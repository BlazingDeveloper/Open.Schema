"""Bugs that used to be hidden by broad fallbacks in the pipeline."""
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import pandas as pd
import pytest

from openschema.generator import generate_from_schema
from openschema.pipeline import run_pipeline_from_schema

SCHEMA = {
    "name": "people",
    "n_rows": 200,
    "fields": [
        {"name": "nickname", "type": "string"},
        {"name": "age", "type": "int", "min": 18, "max": 70},
        {"name": "income", "type": "float", "min": 0, "max": 200000},
    ],
}


@pytest.fixture
def reference_csv(tmp_path):
    rng = np.random.default_rng(1)
    age = rng.integers(18, 70, 400)
    income = age * 1500 + rng.normal(0, 5000, 400)
    path = tmp_path / "ref.csv"
    pd.DataFrame({"nickname": "x", "age": age, "income": income}).to_csv(path, index=False)
    return str(path)


def relational(reference_csv, out):
    return run_pipeline_from_schema(
        SCHEMA, seed="t", out_csv=str(out), reference_csv=reference_csv,
        learn_relations=True, use_relational_generation=True,
    )


def test_relational_mode_keeps_correlations_with_text_columns(reference_csv, tmp_path):
    out = tmp_path / "out.csv"
    res = relational(reference_csv, out)
    assert res["ok"], res.get("error")
    assert res["generation_report"]["relational"].get("generation") is True
    df = pd.read_csv(out)
    assert df["age"].corr(df["income"], method="spearman") > 0.8


def test_relational_mode_is_reproducible(reference_csv, tmp_path):
    a, b = tmp_path / "a.csv", tmp_path / "b.csv"
    relational(reference_csv, a)
    relational(reference_csv, b)
    assert a.read_bytes() == b.read_bytes()


def test_realism_evaluation_runs(reference_csv):
    res = run_pipeline_from_schema(SCHEMA, seed="t", reference_csv=reference_csv, evaluate_realism=True)
    assert res["generation_report"].get("realism")


def test_target_rows_overrides_schema():
    df, _ = generate_from_schema(SCHEMA, seed=1, target_rows=37)
    assert len(df) == 37


def test_unmapped_category_keeps_price_in_range():
    schema = {"n_rows": 300, "fields": [
        {"name": "category", "type": "category", "categories": ["a", "b"]},
        {"name": "price", "type": "float", "min": 10, "max": 20, "mean": None, "std": None},
    ]}
    df, _ = generate_from_schema(schema, seed=1)
    assert df["price"].between(10, 20).all() and df["price"].nunique() > 100


def test_unique_ip_fields_generate():
    df, _ = generate_from_schema({"n_rows": 50, "fields": [{"name": "ip", "type": "ip", "unique": True}]}, seed=1)
    assert df["ip"].is_unique


def test_concurrent_runs_stay_reproducible():
    schema = {"n_rows": 300, "fields": [{"name": "who", "type": "string", "format": "name"}]}
    expected = {s: generate_from_schema(schema, seed=s)[0] for s in range(4)}
    with ThreadPoolExecutor(4) as pool:
        for s, df in pool.map(lambda s: (s, generate_from_schema(schema, seed=s)[0]), list(range(4)) * 5):
            pd.testing.assert_frame_equal(df, expected[s])
