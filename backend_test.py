#!/usr/bin/env python3
"""
Backend API Test Suite for idleGPUrent
Tests all backend endpoints as specified in the review request
"""

import requests
import json
import sys
from datetime import datetime

# Read base URL from .env
BASE_URL = "https://a1d93398-33bf-466d-9e31-fc8dc7996609.preview.emergentagent.com/api"

# Credentials
ADMIN_EMAIL = "admin@idlegpurent.com"
ADMIN_PASSWORD = "@Abc123456"
DEMO_EMAIL = "demo@idlegpurent.com"
DEMO_PASSWORD = "demo1234"

# Test results tracking
test_results = {
    "passed": 0,
    "failed": 0,
    "errors": []
}

def log_test(name, passed, details=""):
    """Log test result"""
    status = "✅ PASS" if passed else "❌ FAIL"
    print(f"{status}: {name}")
    if details:
        print(f"   {details}")
    if passed:
        test_results["passed"] += 1
    else:
        test_results["failed"] += 1
        test_results["errors"].append(f"{name}: {details}")
    print()

def test_auth():
    """Test authentication endpoints"""
    print("\n" + "="*60)
    print("TESTING AUTHENTICATION")
    print("="*60 + "\n")
    
    session = requests.Session()
    
    # Test 1: Signup
    try:
        signup_data = {
            "email": f"testuser_{datetime.now().timestamp()}@test.com",
            "password": "TestPass123!",
            "name": "Test User"
        }
        resp = session.post(f"{BASE_URL}/auth/signup", json=signup_data)
        if resp.status_code == 200:
            data = resp.json()
            if "user" in data and "token" in data and data["user"]["email"] == signup_data["email"]:
                # Check if cookie was set
                has_cookie = "token" in session.cookies
                log_test("POST /api/auth/signup", True, f"User created: {data['user']['email']}, Cookie set: {has_cookie}")
            else:
                log_test("POST /api/auth/signup", False, f"Missing user or token in response: {data}")
        else:
            log_test("POST /api/auth/signup", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("POST /api/auth/signup", False, f"Exception: {str(e)}")
    
    # Test 2: Login with admin credentials
    admin_session = requests.Session()
    try:
        login_data = {"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        resp = admin_session.post(f"{BASE_URL}/auth/login", json=login_data)
        if resp.status_code == 200:
            data = resp.json()
            if data.get("user", {}).get("role") == "admin":
                log_test("POST /api/auth/login (admin)", True, f"Admin logged in: {data['user']['email']}, role: {data['user']['role']}")
            else:
                log_test("POST /api/auth/login (admin)", False, f"Role is not admin: {data}")
        else:
            log_test("POST /api/auth/login (admin)", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("POST /api/auth/login (admin)", False, f"Exception: {str(e)}")
    
    # Test 3: Login with demo user credentials
    demo_session = requests.Session()
    try:
        login_data = {"email": DEMO_EMAIL, "password": DEMO_PASSWORD}
        resp = demo_session.post(f"{BASE_URL}/auth/login", json=login_data)
        if resp.status_code == 200:
            data = resp.json()
            if data.get("user", {}).get("role") == "user":
                log_test("POST /api/auth/login (demo user)", True, f"Demo user logged in: {data['user']['email']}, role: {data['user']['role']}")
            else:
                log_test("POST /api/auth/login (demo user)", False, f"Role is not user: {data}")
        else:
            log_test("POST /api/auth/login (demo user)", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("POST /api/auth/login (demo user)", False, f"Exception: {str(e)}")
    
    # Test 4: GET /api/auth/me with token
    try:
        resp = demo_session.get(f"{BASE_URL}/auth/me")
        if resp.status_code == 200:
            data = resp.json()
            if data.get("user") and data["user"].get("email") == DEMO_EMAIL:
                log_test("GET /api/auth/me (with token)", True, f"User retrieved: {data['user']['email']}")
            else:
                log_test("GET /api/auth/me (with token)", False, f"User data incorrect: {data}")
        else:
            log_test("GET /api/auth/me (with token)", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("GET /api/auth/me (with token)", False, f"Exception: {str(e)}")
    
    # Test 5: POST /api/auth/logout
    try:
        resp = demo_session.post(f"{BASE_URL}/auth/logout")
        if resp.status_code == 200:
            data = resp.json()
            # Check if cookie was cleared
            resp_me = demo_session.get(f"{BASE_URL}/auth/me")
            me_data = resp_me.json()
            if me_data.get("user") is None:
                log_test("POST /api/auth/logout", True, "Logged out successfully, cookie cleared")
            else:
                log_test("POST /api/auth/logout", False, f"Cookie not cleared, /me still returns user: {me_data}")
        else:
            log_test("POST /api/auth/logout", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("POST /api/auth/logout", False, f"Exception: {str(e)}")
    
    # Test 6: Login with bad password
    try:
        login_data = {"email": ADMIN_EMAIL, "password": "wrongpassword"}
        resp = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        if resp.status_code == 401:
            log_test("POST /api/auth/login (bad password)", True, "Correctly returned 401")
        else:
            log_test("POST /api/auth/login (bad password)", False, f"Expected 401, got {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("POST /api/auth/login (bad password)", False, f"Exception: {str(e)}")
    
    return admin_session, demo_session

def test_gpu_marketplace():
    """Test GPU marketplace endpoints"""
    print("\n" + "="*60)
    print("TESTING GPU MARKETPLACE")
    print("="*60 + "\n")
    
    # Test 1: GET /api/gpus (list all)
    try:
        resp = requests.get(f"{BASE_URL}/gpus")
        if resp.status_code == 200:
            data = resp.json()
            listings = data.get("listings", [])
            if len(listings) == 60:
                log_test("GET /api/gpus", True, f"Retrieved {len(listings)} listings")
            else:
                log_test("GET /api/gpus", False, f"Expected 60 listings, got {len(listings)}")
        else:
            log_test("GET /api/gpus", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("GET /api/gpus", False, f"Exception: {str(e)}")
    
    # Test 2: GET /api/gpus?model=H100 (filter by model)
    try:
        resp = requests.get(f"{BASE_URL}/gpus", params={"model": "H100"})
        if resp.status_code == 200:
            data = resp.json()
            listings = data.get("listings", [])
            all_h100 = all("H100" in l.get("gpuModel", "") for l in listings)
            if all_h100 and len(listings) > 0:
                log_test("GET /api/gpus?model=H100", True, f"Retrieved {len(listings)} H100 listings")
            else:
                log_test("GET /api/gpus?model=H100", False, f"Filter failed or no results: {len(listings)} listings")
        else:
            log_test("GET /api/gpus?model=H100", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("GET /api/gpus?model=H100", False, f"Exception: {str(e)}")
    
    # Test 3: GET /api/gpus?location=US-East (filter by location)
    try:
        resp = requests.get(f"{BASE_URL}/gpus", params={"location": "US-East"})
        if resp.status_code == 200:
            data = resp.json()
            listings = data.get("listings", [])
            all_us_east = all(l.get("location") == "US-East" for l in listings)
            if all_us_east and len(listings) > 0:
                log_test("GET /api/gpus?location=US-East", True, f"Retrieved {len(listings)} US-East listings")
            else:
                log_test("GET /api/gpus?location=US-East", False, f"Filter failed: {len(listings)} listings")
        else:
            log_test("GET /api/gpus?location=US-East", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("GET /api/gpus?location=US-East", False, f"Exception: {str(e)}")
    
    # Test 4: Multi-filter with sort
    try:
        params = {
            "minVram": 40,
            "maxPrice": 2,
            "verified": "true",
            "sort": "teraflops",
            "order": "desc"
        }
        resp = requests.get(f"{BASE_URL}/gpus", params=params)
        if resp.status_code == 200:
            data = resp.json()
            listings = data.get("listings", [])
            # Check filters
            valid = all(
                l.get("vram", 0) >= 40 and 
                l.get("pricePerHour", 999) <= 2 and 
                l.get("verified") == True 
                for l in listings
            )
            # Check sort order (descending teraflops)
            sorted_correctly = all(
                listings[i].get("teraflops", 0) >= listings[i+1].get("teraflops", 0) 
                for i in range(len(listings)-1)
            ) if len(listings) > 1 else True
            
            if valid and sorted_correctly:
                log_test("GET /api/gpus (multi-filter + sort)", True, f"Retrieved {len(listings)} filtered & sorted listings")
            else:
                log_test("GET /api/gpus (multi-filter + sort)", False, f"Filter or sort failed: valid={valid}, sorted={sorted_correctly}")
        else:
            log_test("GET /api/gpus (multi-filter + sort)", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("GET /api/gpus (multi-filter + sort)", False, f"Exception: {str(e)}")
    
    # Test 5: GET /api/gpus/stats
    try:
        resp = requests.get(f"{BASE_URL}/gpus/stats")
        if resp.status_code == 200:
            data = resp.json()
            if "total" in data and "verified" in data and "byModel" in data:
                log_test("GET /api/gpus/stats", True, f"Stats: {data['total']} total, {data['verified']} verified, {len(data['byModel'])} models")
            else:
                log_test("GET /api/gpus/stats", False, f"Missing fields in stats: {data}")
        else:
            log_test("GET /api/gpus/stats", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("GET /api/gpus/stats", False, f"Exception: {str(e)}")
    
    # Test 6: GET /api/gpus/:id (single listing)
    listing_id = None
    try:
        # First get a listing ID
        resp = requests.get(f"{BASE_URL}/gpus")
        if resp.status_code == 200:
            listings = resp.json().get("listings", [])
            if listings:
                listing_id = listings[0].get("id")
                
                # Now get single listing
                resp2 = requests.get(f"{BASE_URL}/gpus/{listing_id}")
                if resp2.status_code == 200:
                    data = resp2.json()
                    if data.get("listing", {}).get("id") == listing_id:
                        log_test("GET /api/gpus/:id", True, f"Retrieved listing {listing_id}")
                    else:
                        log_test("GET /api/gpus/:id", False, f"Listing ID mismatch: {data}")
                else:
                    log_test("GET /api/gpus/:id", False, f"Status {resp2.status_code}: {resp2.text}")
            else:
                log_test("GET /api/gpus/:id", False, "No listings available to test")
        else:
            log_test("GET /api/gpus/:id", False, f"Failed to get listings: {resp.status_code}")
    except Exception as e:
        log_test("GET /api/gpus/:id", False, f"Exception: {str(e)}")
    
    return listing_id

def test_rentals(admin_session, demo_session, listing_id):
    """Test rental endpoints"""
    print("\n" + "="*60)
    print("TESTING RENTALS")
    print("="*60 + "\n")
    
    # Re-login demo user to ensure fresh session
    demo_session = requests.Session()
    demo_session.post(f"{BASE_URL}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD})
    
    rental_id = None
    
    # Test 1: POST /api/rentals without auth
    try:
        rental_data = {
            "listingId": listing_id,
            "hours": 2,
            "image": "pytorch/pytorch:latest"
        }
        resp = requests.post(f"{BASE_URL}/rentals", json=rental_data)
        if resp.status_code == 401:
            log_test("POST /api/rentals (without auth)", True, "Correctly returned 401")
        else:
            log_test("POST /api/rentals (without auth)", False, f"Expected 401, got {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("POST /api/rentals (without auth)", False, f"Exception: {str(e)}")
    
    # Test 2: POST /api/rentals with auth
    if listing_id:
        try:
            rental_data = {
                "listingId": listing_id,
                "hours": 2,
                "image": "pytorch/pytorch:latest"
            }
            resp = demo_session.post(f"{BASE_URL}/rentals", json=rental_data)
            if resp.status_code == 200:
                data = resp.json()
                rental = data.get("rental", {})
                if all(k in rental for k in ["id", "sshPort", "ipAddress", "totalCost"]):
                    rental_id = rental.get("id")
                    log_test("POST /api/rentals (with auth)", True, 
                            f"Rental created: {rental['id']}, SSH: {rental['ipAddress']}:{rental['sshPort']}, Cost: ${rental['totalCost']}")
                else:
                    log_test("POST /api/rentals (with auth)", False, f"Missing fields in rental: {rental}")
            else:
                log_test("POST /api/rentals (with auth)", False, f"Status {resp.status_code}: {resp.text}")
        except Exception as e:
            log_test("POST /api/rentals (with auth)", False, f"Exception: {str(e)}")
    else:
        log_test("POST /api/rentals (with auth)", False, "No listing ID available")
    
    # Test 3: GET /api/rentals (user sees own)
    try:
        resp = demo_session.get(f"{BASE_URL}/rentals")
        if resp.status_code == 200:
            data = resp.json()
            rentals = data.get("rentals", [])
            log_test("GET /api/rentals (as user)", True, f"Retrieved {len(rentals)} rentals")
        else:
            log_test("GET /api/rentals (as user)", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("GET /api/rentals (as user)", False, f"Exception: {str(e)}")
    
    # Test 4: GET /api/rentals (admin sees all)
    # Re-login admin to ensure fresh session
    admin_session = requests.Session()
    admin_session.post(f"{BASE_URL}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    
    try:
        resp = admin_session.get(f"{BASE_URL}/rentals")
        if resp.status_code == 200:
            data = resp.json()
            rentals = data.get("rentals", [])
            log_test("GET /api/rentals (as admin)", True, f"Admin retrieved {len(rentals)} rentals (all users)")
        else:
            log_test("GET /api/rentals (as admin)", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("GET /api/rentals (as admin)", False, f"Exception: {str(e)}")
    
    # Test 5: POST /api/rentals/:id/stop
    if rental_id:
        try:
            resp = demo_session.post(f"{BASE_URL}/rentals/{rental_id}/stop")
            if resp.status_code == 200:
                log_test("POST /api/rentals/:id/stop", True, f"Rental {rental_id} stopped")
            else:
                log_test("POST /api/rentals/:id/stop", False, f"Status {resp.status_code}: {resp.text}")
        except Exception as e:
            log_test("POST /api/rentals/:id/stop", False, f"Exception: {str(e)}")
    else:
        log_test("POST /api/rentals/:id/stop", False, "No rental ID available")

def test_stripe():
    """Test Stripe endpoints"""
    print("\n" + "="*60)
    print("TESTING STRIPE")
    print("="*60 + "\n")
    
    # Re-login demo user
    demo_session = requests.Session()
    demo_session.post(f"{BASE_URL}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD})
    
    # Test 1: POST /api/stripe/checkout without auth
    try:
        resp = requests.post(f"{BASE_URL}/stripe/checkout", json={"planId": "professional"})
        if resp.status_code == 401:
            log_test("POST /api/stripe/checkout (without auth)", True, "Correctly returned 401")
        else:
            log_test("POST /api/stripe/checkout (without auth)", False, f"Expected 401, got {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("POST /api/stripe/checkout (without auth)", False, f"Exception: {str(e)}")
    
    # Test 2: POST /api/stripe/checkout with invalid planId
    try:
        resp = demo_session.post(f"{BASE_URL}/stripe/checkout", json={"planId": "invalid_plan"})
        if resp.status_code == 400:
            log_test("POST /api/stripe/checkout (invalid plan)", True, "Correctly returned 400")
        else:
            log_test("POST /api/stripe/checkout (invalid plan)", False, f"Expected 400, got {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("POST /api/stripe/checkout (invalid plan)", False, f"Exception: {str(e)}")
    
    # Test 3: POST /api/stripe/checkout with valid planId
    try:
        resp = demo_session.post(f"{BASE_URL}/stripe/checkout", json={"planId": "professional"})
        if resp.status_code == 200:
            data = resp.json()
            url = data.get("url", "")
            if url.startswith("https://checkout.stripe.com"):
                log_test("POST /api/stripe/checkout (valid plan)", True, f"Checkout URL: {url[:50]}...")
            else:
                log_test("POST /api/stripe/checkout (valid plan)", False, f"Invalid URL: {url}")
        else:
            log_test("POST /api/stripe/checkout (valid plan)", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("POST /api/stripe/checkout (valid plan)", False, f"Exception: {str(e)}")

def test_admin():
    """Test admin endpoints"""
    print("\n" + "="*60)
    print("TESTING ADMIN ENDPOINTS")
    print("="*60 + "\n")
    
    # Re-login admin
    admin_session = requests.Session()
    admin_session.post(f"{BASE_URL}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    
    # Re-login demo user
    demo_session = requests.Session()
    demo_session.post(f"{BASE_URL}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD})
    
    # Test 1: GET /api/admin/stats as regular user (should fail)
    try:
        resp = demo_session.get(f"{BASE_URL}/admin/stats")
        if resp.status_code == 403:
            log_test("GET /api/admin/stats (as user)", True, "Correctly returned 403")
        else:
            log_test("GET /api/admin/stats (as user)", False, f"Expected 403, got {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("GET /api/admin/stats (as user)", False, f"Exception: {str(e)}")
    
    # Test 2: GET /api/admin/stats as admin
    try:
        resp = admin_session.get(f"{BASE_URL}/admin/stats")
        if resp.status_code == 200:
            data = resp.json()
            if all(k in data for k in ["users", "rentals", "listings", "revenue", "subscriptions"]):
                log_test("GET /api/admin/stats (as admin)", True, 
                        f"Stats: {data['users']} users, {data['rentals']} rentals, {data['listings']} listings, ${data['revenue']} revenue, {data['subscriptions']} subscriptions")
            else:
                log_test("GET /api/admin/stats (as admin)", False, f"Missing fields: {data}")
        else:
            log_test("GET /api/admin/stats (as admin)", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("GET /api/admin/stats (as admin)", False, f"Exception: {str(e)}")
    
    # Test 3: GET /api/admin/users as admin
    try:
        resp = admin_session.get(f"{BASE_URL}/admin/users")
        if resp.status_code == 200:
            data = resp.json()
            users = data.get("users", [])
            # Check that passwords are not included
            has_password = any("password" in u for u in users)
            if not has_password and len(users) > 0:
                log_test("GET /api/admin/users (as admin)", True, f"Retrieved {len(users)} users (no passwords)")
            else:
                log_test("GET /api/admin/users (as admin)", False, f"Password leak or no users: has_password={has_password}, count={len(users)}")
        else:
            log_test("GET /api/admin/users (as admin)", False, f"Status {resp.status_code}: {resp.text}")
    except Exception as e:
        log_test("GET /api/admin/users (as admin)", False, f"Exception: {str(e)}")

def main():
    """Run all tests"""
    print("\n" + "="*60)
    print("idleGPUrent Backend API Test Suite")
    print("="*60)
    print(f"Base URL: {BASE_URL}")
    print(f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    try:
        # Run all test suites
        admin_session, demo_session = test_auth()
        listing_id = test_gpu_marketplace()
        test_rentals(admin_session, demo_session, listing_id)
        test_stripe()
        test_admin()
        
        # Print summary
        print("\n" + "="*60)
        print("TEST SUMMARY")
        print("="*60)
        print(f"✅ Passed: {test_results['passed']}")
        print(f"❌ Failed: {test_results['failed']}")
        print(f"Total: {test_results['passed'] + test_results['failed']}")
        
        if test_results['failed'] > 0:
            print("\n" + "="*60)
            print("FAILED TESTS:")
            print("="*60)
            for error in test_results['errors']:
                print(f"  • {error}")
        
        print("\n" + "="*60)
        print(f"Completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("="*60 + "\n")
        
        # Exit with appropriate code
        sys.exit(0 if test_results['failed'] == 0 else 1)
        
    except Exception as e:
        print(f"\n❌ CRITICAL ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()
