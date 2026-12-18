import time


def test_register_and_login_flow(client):
    ts = int(time.time() * 1000)
    username = f"deploy_user_{ts}"
    password = "SecurePassword123!"

    # 1. Register new user
    reg_res = client.post(
        "/api/v1/auth/register",
        json={
            "username": username,
            "email": f"{username}@gavitechnologies.com",
            "password": password,
            "full_name": "Deployment Test User",
        },
    )
    assert reg_res.status_code == 201, reg_res.text
    reg_data = reg_res.json()
    assert "access_token" in reg_data
    assert reg_data["user"]["username"] == username

    # 2. Login with credentials
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "username": username,
            "password": password,
        },
    )
    assert login_res.status_code == 200, login_res.text
    login_data = login_res.json()
    assert "access_token" in login_data
    assert login_data["user"]["username"] == username

    # 3. Invalid password check
    bad_res = client.post(
        "/api/v1/auth/login",
        json={
            "username": username,
            "password": "WrongPassword!",
        },
    )
    assert bad_res.status_code == 401
