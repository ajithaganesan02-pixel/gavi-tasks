import time


def test_task_crud_and_multi_tenant_isolation(client):
    ts = int(time.time() * 1000)
    user_a = f"tenant_a_{ts}"
    user_b = f"tenant_b_{ts}"
    password = "SecurePassword123!"

    # Register user A
    r_a = client.post(
        "/api/v1/auth/register",
        json={
            "username": user_a,
            "email": f"{user_a}@test.com",
            "password": password,
            "full_name": "Tenant A",
        },
    )
    token_a = r_a.json()["access_token"]
    headers_a = {"Authorization": f"Bearer {token_a}"}

    # Register user B
    r_b = client.post(
        "/api/v1/auth/register",
        json={
            "username": user_b,
            "email": f"{user_b}@test.com",
            "password": password,
            "full_name": "Tenant B",
        },
    )
    token_b = r_b.json()["access_token"]
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # 1. User A creates task
    task_res = client.post(
        "/api/v1/tasks",
        headers=headers_a,
        json={
            "title": "A Private Enterprise Task",
            "description": "Sensitive deployment data.",
            "priority": "urgent",
            "category": "Engineering",
            "status": "pending",
        },
    )
    assert task_res.status_code == 201, task_res.text
    task_a = task_res.json()
    task_a_id = task_a["id"]

    # 2. User A fetches tasks - sees task A
    list_a = client.get("/api/v1/tasks", headers=headers_a).json()
    assert any(t["id"] == task_a_id for t in list_a)

    # 3. User B fetches tasks - cannot see task A
    list_b = client.get("/api/v1/tasks", headers=headers_b).json()
    assert not any(t["id"] == task_a_id for t in list_b)

    # 4. User B attempts IDOR attack to read A's task -> 404
    idor_get = client.get(f"/api/v1/tasks/{task_a_id}", headers=headers_b)
    assert idor_get.status_code == 404

    # 5. User B attempts IDOR attack to update A's task -> 404
    idor_put = client.put(
        f"/api/v1/tasks/{task_a_id}",
        headers=headers_b,
        json={"title": "Hacked Title"},
    )
    assert idor_put.status_code == 404

    # 6. User B attempts IDOR attack to delete A's task -> 404
    idor_del = client.delete(f"/api/v1/tasks/{task_a_id}", headers=headers_b)
    assert idor_del.status_code == 404

    # 7. User A updates task A
    upd_res = client.put(
        f"/api/v1/tasks/{task_a_id}",
        headers=headers_a,
        json={"status": "completed"},
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["status"] == "completed"

    # 8. User A deletes task A
    del_res = client.delete(f"/api/v1/tasks/{task_a_id}", headers=headers_a)
    assert del_res.status_code == 204
