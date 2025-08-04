import requests
import sys
import json
from datetime import datetime
import uuid

class NetworkProAPITester:
    def __init__(self, base_url="https://ea2e2446-535d-4420-b0ce-53f058fe0d07.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.business_profile_id = None
        self.buyer_id = None
        self.message_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {}
        if not files:
            headers['Content-Type'] = 'application/json'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files)
                else:
                    response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root endpoint"""
        return self.run_test("Root Endpoint", "GET", "", 200)

    def test_create_business_profile(self):
        """Test creating business profile"""
        business_data = {
            "company_name": "Test Company Ltd",
            "description": "A test company for networking",
            "services": ["Web Development", "Consulting", "Design"],
            "contact_person": "John Doe",
            "email": "john@testcompany.com",
            "phone": "+1234567890",
            "address": "123 Test Street, Test City, TC 12345",
            "website": "https://testcompany.com"
        }
        
        success, response = self.run_test(
            "Create Business Profile",
            "POST",
            "api/business-profile",
            200,
            data=business_data
        )
        
        if success and 'id' in response:
            self.business_profile_id = response['id']
            print(f"   Business Profile ID: {self.business_profile_id}")
        
        return success

    def test_get_business_profile(self):
        """Test getting business profile"""
        return self.run_test(
            "Get Business Profile",
            "GET",
            "api/business-profile",
            200
        )

    def test_update_business_profile(self):
        """Test updating business profile"""
        if not self.business_profile_id:
            print("❌ Cannot test update - no business profile ID")
            return False
            
        updated_data = {
            "company_name": "Updated Test Company Ltd",
            "description": "An updated test company for networking",
            "services": ["Web Development", "Consulting", "Design", "Marketing"],
            "contact_person": "John Doe",
            "email": "john.updated@testcompany.com",
            "phone": "+1234567890",
            "address": "456 Updated Street, Test City, TC 12345",
            "website": "https://updatedtestcompany.com"
        }
        
        return self.run_test(
            "Update Business Profile",
            "PUT",
            f"api/business-profile/{self.business_profile_id}",
            200,
            data=updated_data
        )

    def test_create_buyer_profile(self):
        """Test creating buyer profile"""
        buyer_data = {
            "name": "Jane Smith",
            "email": "jane.smith@buyercompany.com",
            "phone": "+9876543210",
            "company": "Buyer Company Inc",
            "title": "Procurement Manager",
            "interests": ["Technology", "Innovation", "Sustainability"],
            "notes": "Interested in eco-friendly solutions"
        }
        
        success, response = self.run_test(
            "Create Buyer Profile",
            "POST",
            "api/buyers",
            200,
            data=buyer_data
        )
        
        if success and 'id' in response:
            self.buyer_id = response['id']
            print(f"   Buyer ID: {self.buyer_id}")
        
        return success

    def test_get_buyers(self):
        """Test getting all buyers"""
        return self.run_test(
            "Get All Buyers",
            "GET",
            "api/buyers",
            200
        )

    def test_get_buyer_by_id(self):
        """Test getting specific buyer"""
        if not self.buyer_id:
            print("❌ Cannot test get buyer - no buyer ID")
            return False
            
        return self.run_test(
            "Get Buyer by ID",
            "GET",
            f"api/buyers/{self.buyer_id}",
            200
        )

    def test_update_buyer_profile(self):
        """Test updating buyer profile"""
        if not self.buyer_id:
            print("❌ Cannot test update buyer - no buyer ID")
            return False
            
        updated_buyer_data = {
            "name": "Jane Smith Updated",
            "email": "jane.smith.updated@buyercompany.com",
            "phone": "+9876543210",
            "company": "Updated Buyer Company Inc",
            "title": "Senior Procurement Manager",
            "interests": ["Technology", "Innovation", "Sustainability", "AI"],
            "notes": "Very interested in AI and eco-friendly solutions"
        }
        
        return self.run_test(
            "Update Buyer Profile",
            "PUT",
            f"api/buyers/{self.buyer_id}",
            200,
            data=updated_buyer_data
        )

    def test_create_intro_message(self):
        """Test creating introduction message"""
        if not self.buyer_id or not self.business_profile_id:
            print("❌ Cannot test message creation - missing buyer or business profile ID")
            return False
            
        message_data = {
            "buyer_id": self.buyer_id,
            "business_id": self.business_profile_id,
            "subject": "Introduction from Test Company Ltd",
            "message_content": "Dear Jane, I hope this message finds you well. I wanted to introduce our company and explore potential collaboration opportunities...",
            "status": "draft",
            "send_via": ["email", "whatsapp"]
        }
        
        success, response = self.run_test(
            "Create Introduction Message",
            "POST",
            "api/messages",
            200,
            data=message_data
        )
        
        if success and 'id' in response:
            self.message_id = response['id']
            print(f"   Message ID: {self.message_id}")
        
        return success

    def test_get_messages(self):
        """Test getting all messages"""
        return self.run_test(
            "Get All Messages",
            "GET",
            "api/messages",
            200
        )

    def test_get_message_by_id(self):
        """Test getting specific message"""
        if not self.message_id:
            print("❌ Cannot test get message - no message ID")
            return False
            
        return self.run_test(
            "Get Message by ID",
            "GET",
            f"api/messages/{self.message_id}",
            200
        )

    def test_send_message(self):
        """Test sending message"""
        if not self.message_id:
            print("❌ Cannot test send message - no message ID")
            return False
            
        return self.run_test(
            "Send Message",
            "POST",
            f"api/messages/{self.message_id}/send",
            200
        )

    def test_delete_buyer(self):
        """Test deleting buyer (should be last test)"""
        if not self.buyer_id:
            print("❌ Cannot test delete buyer - no buyer ID")
            return False
            
        return self.run_test(
            "Delete Buyer",
            "DELETE",
            f"api/buyers/{self.buyer_id}",
            200
        )

def main():
    print("🚀 Starting NetworkPro API Tests")
    print("=" * 50)
    
    tester = NetworkProAPITester()
    
    # Test sequence
    tests = [
        ("Root Endpoint", tester.test_root_endpoint),
        ("Create Business Profile", tester.test_create_business_profile),
        ("Get Business Profile", tester.test_get_business_profile),
        ("Update Business Profile", tester.test_update_business_profile),
        ("Create Buyer Profile", tester.test_create_buyer_profile),
        ("Get All Buyers", tester.test_get_buyers),
        ("Get Buyer by ID", tester.test_get_buyer_by_id),
        ("Update Buyer Profile", tester.test_update_buyer_profile),
        ("Create Introduction Message", tester.test_create_intro_message),
        ("Get All Messages", tester.test_get_messages),
        ("Get Message by ID", tester.test_get_message_by_id),
        ("Send Message", tester.test_send_message),
        ("Delete Buyer", tester.test_delete_buyer),
    ]
    
    print(f"Running {len(tests)} API tests...\n")
    
    for test_name, test_func in tests:
        try:
            test_func()
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
            tester.tests_run += 1
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results:")
    print(f"   Tests Run: {tester.tests_run}")
    print(f"   Tests Passed: {tester.tests_passed}")
    print(f"   Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"   Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed!")
        return 1

if __name__ == "__main__":
    sys.exit(main())