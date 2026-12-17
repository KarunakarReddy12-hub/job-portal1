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


def test_saved_upload_sort():
    with TestClient(app) as c:
        r = c.post("/auth/register", json={"name": "R", "email": "r2@x.com", "password": "password123", "role": "recruiter"}).json()
        rh = {"Authorization": f"Bearer {r['access_token']}"}
        co = c.post("/companies", json={"name": "Beta"}, headers=rh).json()
        j = c.post("/jobs", json={"title": "QA", "description": "d", "location": "X", "company_id": co["id"], "salary_max": 500}, headers=rh).json()
        s = c.post("/auth/register", json={"name": "S", "email": "s2@x.com", "password": "password123", "role": "job_seeker"}).json()
        sh = {"Authorization": f"Bearer {s['access_token']}"}
        assert c.post(f"/saved/{j['id']}", headers=sh).status_code == 204
        assert c.post(f"/saved/{j['id']}", headers=sh).status_code == 204  # idempotent
        assert c.get("/saved/ids", headers=sh).json() == [j["id"]]
        assert len(c.get("/saved", headers=sh).json()) == 1
        assert c.post(f"/saved/{j['id']}", headers=rh).status_code == 403
        assert c.delete(f"/saved/{j['id']}", headers=sh).status_code == 204
        assert c.get("/saved/ids", headers=sh).json() == []
        up = c.post("/uploads/resume", files={"file": ("cv.pdf", b"%PDF-1.4 test", "application/pdf")}, headers=sh)
        assert up.status_code == 200, up.text
        assert c.get(up.json()["url"]).status_code == 200
        assert c.post("/uploads/resume", files={"file": ("x.exe", b"hi", "application/octet-stream")}, headers=sh).status_code == 422
        assert c.post("/uploads/resume", files={"file": ("cv.pdf", b"x", "application/pdf")}, headers=rh).status_code == 403
        assert c.get("/jobs?sort=salary").status_code == 200
        mine = c.get("/jobs/mine", headers=rh).json()
        assert mine[0]["applications_count"] == 0
