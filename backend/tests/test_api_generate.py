import pytest
from fastapi.testclient import TestClient

from backend.app.main import create_app
from backend.app.services.job_manager import InMemoryJobManager, JobStatus

SCHEMA = {"name": "Demo Set", "fields": [
    {"name": "id", "type": "string", "format": "uuid", "unique": True},
    {"name": "score", "type": "int", "min": 1, "max": 5},
]}


@pytest.fixture
def client():
    return TestClient(create_app())


def generate(client, **overrides):
    return client.post("/v1/generate", json={"schema": SCHEMA, "target_rows": 25, "seed": "t", **overrides})


def test_generates_a_downloadable_dataset(client):
    r = generate(client)
    assert r.status_code == 202
    job = client.get(f"/v1/jobs/{r.json()['job_id']}").json()
    assert job["status"] == "SUCCESS", job
    assert job["result"]["rows"] == 25 and job["result"]["valid"]
    assert job["result"]["columns"] == ["id", "score"]
    assert "csv_path" not in job
    csv = client.get(f"/v1/jobs/{job['id']}/csv")
    assert csv.status_code == 200
    assert len(csv.text.splitlines()) == 26
    assert "demo_set.csv" in csv.headers["content-disposition"]


def test_same_seed_gives_the_same_csv(client):
    a, b, c = (generate(client, seed=s).json()["job_id"] for s in ("x", "x", "y"))
    csv = lambda j: client.get(f"/v1/jobs/{j}/csv").text
    assert csv(a) == csv(b) != csv(c)


@pytest.mark.parametrize("bad", [
    {"schema": {}},
    {"schema": {"fields": []}},
    {"schema": {"fields": [{"name": "a", "type": "nope"}]}},
    {"target_rows": 0},
    {"target_rows": 10_000_000},
])
def test_rejects_bad_requests(client, bad):
    assert generate(client, **bad).status_code == 422


def test_unknown_job(client):
    assert client.get("/v1/jobs/nope").status_code == 404
    assert client.get("/v1/jobs/nope/csv").status_code == 404


def test_every_bundled_example_generates(client):
    examples = client.get("/v1/examples").json()["examples"]
    assert examples
    for ex in examples:
        job_id = generate(client, schema=ex).json()["job_id"]
        job = client.get(f"/v1/jobs/{job_id}").json()
        assert job["status"] == "SUCCESS", (ex["name"], job["error"])


def test_old_jobs_are_dropped():
    jobs = InMemoryJobManager(max_jobs=2)
    for i in range(4):
        jobs.create_job(str(i), "n", {})
        jobs.update(str(i), status=JobStatus.SUCCESS)
    assert [j["id"] for j in jobs.list_jobs()] == ["3", "2"]


def test_schema_errors_name_the_field(client):
    r = generate(client, schema={"fields": [{"name": "a", "type": "nope"}]})
    assert r.json()["detail"] == "Invalid schema: Field 'a': Unsupported field type: nope"
