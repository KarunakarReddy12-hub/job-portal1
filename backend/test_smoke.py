from fastapi.testclient import TestClient
from app.main import app

def test_flow(tmp_path):
    with TestClient(app) as c:
        r = c.post("/auth/register", json={"name": "R", "email": "r1@x.com", "password": "password123", "role": "recruiter"})
        assert r.status_code == 201, r.text
        rh = {"Authorization": f"Bearer {r.json()['access_token']}"}
        co = c.post("/companies", json={"name": "Acme"}, headers=rh).json()
        job = c.post("/jobs", json={"title": "Dev", "description": "d", "location": "Hyd", "company_id": co["id"]}, headers=rh)
        assert job.status_code == 201, job.text
        jid = job.json()["id"]
        s = c.post("/auth/register", json={"name": "S", "email": "s1@x.com", "password": "password123", "role": "job_seeker"}).json()
        sh = {"Authorization": f"Bearer {s['access_token']}"}
        assert c.post("/companies", json={"name": "Bad"}, headers=sh).status_code == 403
        assert c.post(f"/jobs/{jid}/apply", json={"cover_letter": "hi"}, headers=sh).status_code == 201
        assert c.post(f"/jobs/{jid}/apply", json={}, headers=sh).status_code == 409
        assert c.post(f"/jobs/{jid}/apply", json={}, headers=rh).status_code == 403
        apps = c.get(f"/jobs/{jid}/applications", headers=rh).json()
        assert len(apps) == 1
        assert c.patch(f"/applications/{apps[0]['id']}/status", json={"status": "shortlisted"}, headers=rh).json()["status"] == "shortlisted"
        assert c.get("/jobs?q=dev").json()["total"] == 1
        lg = c.post("/auth/login", data={"username": "s1@x.com", "password": "password123"})
        assert lg.status_code == 200
        assert c.post("/auth/login", data={"username": "s1@x.com", "password": "wrong"}).status_code == 401
        assert c.get("/auth/me").status_code == 401
