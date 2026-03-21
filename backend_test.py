#!/usr/bin/env python3
"""
Sharved API Backend Testing Suite
Tests all backend endpoints systematically
"""

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://item-scanner-11.preview.emergentagent.com/api"
SESSION_TOKEN = "test_session_1774112944929"
USER_ID = "test-user-1774112944929"

# Headers for authenticated requests
AUTH_HEADERS = {
    "Authorization": f"Bearer {SESSION_TOKEN}",
    "Content-Type": "application/json"
}

def test_public_endpoints():
    """Test public endpoints that don't require authentication"""
    print("=== TESTING PUBLIC ENDPOINTS ===")
    
    # Test root endpoint
    try:
        response = requests.get(f"{BASE_URL}/")
        print(f"✓ GET / - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  Response: {data}")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ GET / - Error: {e}")
    
    # Test health check
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"✓ GET /health - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  Response: {data}")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ GET /health - Error: {e}")
    
    # Test categories
    try:
        response = requests.get(f"{BASE_URL}/categories")
        print(f"✓ GET /categories - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  Found {len(data)} categories")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ GET /categories - Error: {e}")
    
    # Test public posts feed
    try:
        response = requests.get(f"{BASE_URL}/posts")
        print(f"✓ GET /posts - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  Found {len(data)} posts")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ GET /posts - Error: {e}")
    
    # Test marketplace
    try:
        response = requests.get(f"{BASE_URL}/marketplace")
        print(f"✓ GET /marketplace - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  Found {len(data)} marketplace items")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ GET /marketplace - Error: {e}")

def test_authentication():
    """Test authentication endpoints"""
    print("\n=== TESTING AUTHENTICATION ===")
    
    # Test get current user
    try:
        response = requests.get(f"{BASE_URL}/auth/me", headers=AUTH_HEADERS)
        print(f"✓ GET /auth/me - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  User: {data.get('name')} ({data.get('email')})")
            print(f"  User ID: {data.get('user_id')}")
            return True
        else:
            print(f"  Error: {response.text}")
            return False
    except Exception as e:
        print(f"✗ GET /auth/me - Error: {e}")
        return False

def test_collection_items():
    """Test collection items CRUD operations"""
    print("\n=== TESTING COLLECTION ITEMS ===")
    
    # Test get items (empty collection)
    try:
        response = requests.get(f"{BASE_URL}/items", headers=AUTH_HEADERS)
        print(f"✓ GET /items - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  Found {len(data)} items in collection")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ GET /items - Error: {e}")
    
    # Test create item
    item_data = {
        "name": "Vintage Pokemon Card",
        "category": "cards",
        "description": "Rare Charizard card from 1999",
        "purchase_price": 50.0,
        "current_value": 150.0,
        "rarity_score": 8,
        "condition": "excellent",
        "tags": ["pokemon", "vintage", "charizard"]
    }
    
    created_item_id = None
    try:
        response = requests.post(f"{BASE_URL}/items", headers=AUTH_HEADERS, json=item_data)
        print(f"✓ POST /items - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            created_item_id = data.get('id')
            print(f"  Created item: {data.get('name')} (ID: {created_item_id})")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ POST /items - Error: {e}")
    
    # Test get single item
    if created_item_id:
        try:
            response = requests.get(f"{BASE_URL}/items/{created_item_id}", headers=AUTH_HEADERS)
            print(f"✓ GET /items/{created_item_id} - Status: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                print(f"  Item: {data.get('name')} - Value: ${data.get('current_value')}")
            else:
                print(f"  Error: {response.text}")
        except Exception as e:
            print(f"✗ GET /items/{created_item_id} - Error: {e}")
        
        # Test update item
        update_data = {
            "current_value": 200.0,
            "description": "Updated description - even rarer!"
        }
        try:
            response = requests.put(f"{BASE_URL}/items/{created_item_id}", headers=AUTH_HEADERS, json=update_data)
            print(f"✓ PUT /items/{created_item_id} - Status: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                print(f"  Updated value: ${data.get('current_value')}")
            else:
                print(f"  Error: {response.text}")
        except Exception as e:
            print(f"✗ PUT /items/{created_item_id} - Error: {e}")
    
    return created_item_id

def test_folders():
    """Test folders CRUD operations"""
    print("\n=== TESTING FOLDERS ===")
    
    # Test get folders (empty)
    try:
        response = requests.get(f"{BASE_URL}/folders", headers=AUTH_HEADERS)
        print(f"✓ GET /folders - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  Found {len(data)} folders")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ GET /folders - Error: {e}")
    
    # Test create folder
    folder_data = {
        "name": "Pokemon Collection",
        "color": "#FF6B6B"
    }
    
    created_folder_id = None
    try:
        response = requests.post(f"{BASE_URL}/folders", headers=AUTH_HEADERS, json=folder_data)
        print(f"✓ POST /folders - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            created_folder_id = data.get('id')
            print(f"  Created folder: {data.get('name')} (ID: {created_folder_id})")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ POST /folders - Error: {e}")
    
    return created_folder_id

def test_posts_and_social():
    """Test posts, likes, and comments"""
    print("\n=== TESTING POSTS & SOCIAL FEATURES ===")
    
    # Test create post
    post_data = {
        "type": "image",
        "content": "Check out my new Pokemon card!",
        "images": ["data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="]
    }
    
    created_post_id = None
    try:
        response = requests.post(f"{BASE_URL}/posts", headers=AUTH_HEADERS, json=post_data)
        print(f"✓ POST /posts - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            created_post_id = data.get('id')
            print(f"  Created post: {data.get('content')} (ID: {created_post_id})")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ POST /posts - Error: {e}")
    
    # Test get single post
    if created_post_id:
        try:
            response = requests.get(f"{BASE_URL}/posts/{created_post_id}")
            print(f"✓ GET /posts/{created_post_id} - Status: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                print(f"  Post content: {data.get('content')}")
            else:
                print(f"  Error: {response.text}")
        except Exception as e:
            print(f"✗ GET /posts/{created_post_id} - Error: {e}")
        
        # Test like post
        try:
            response = requests.post(f"{BASE_URL}/posts/{created_post_id}/like", headers=AUTH_HEADERS)
            print(f"✓ POST /posts/{created_post_id}/like - Status: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                print(f"  Liked: {data.get('liked')}")
            else:
                print(f"  Error: {response.text}")
        except Exception as e:
            print(f"✗ POST /posts/{created_post_id}/like - Error: {e}")
        
        # Test check liked status
        try:
            response = requests.get(f"{BASE_URL}/posts/{created_post_id}/liked", headers=AUTH_HEADERS)
            print(f"✓ GET /posts/{created_post_id}/liked - Status: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                print(f"  Is liked: {data.get('liked')}")
            else:
                print(f"  Error: {response.text}")
        except Exception as e:
            print(f"✗ GET /posts/{created_post_id}/liked - Error: {e}")
        
        # Test add comment
        comment_data = {"content": "Amazing card! Where did you find it?"}
        try:
            response = requests.post(f"{BASE_URL}/posts/{created_post_id}/comments", headers=AUTH_HEADERS, json=comment_data)
            print(f"✓ POST /posts/{created_post_id}/comments - Status: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                print(f"  Comment added: {data.get('content')}")
            else:
                print(f"  Error: {response.text}")
        except Exception as e:
            print(f"✗ POST /posts/{created_post_id}/comments - Error: {e}")
        
        # Test get comments
        try:
            response = requests.get(f"{BASE_URL}/posts/{created_post_id}/comments")
            print(f"✓ GET /posts/{created_post_id}/comments - Status: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                print(f"  Found {len(data)} comments")
            else:
                print(f"  Error: {response.text}")
        except Exception as e:
            print(f"✗ GET /posts/{created_post_id}/comments - Error: {e}")
    
    return created_post_id

def test_user_stats():
    """Test user stats endpoint"""
    print("\n=== TESTING USER STATS ===")
    
    try:
        response = requests.get(f"{BASE_URL}/stats", headers=AUTH_HEADERS)
        print(f"✓ GET /stats - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  Total items: {data.get('total_items')}")
            print(f"  Total value: ${data.get('total_value')}")
            print(f"  ROI: {data.get('roi_percentage')}%")
            print(f"  Categories: {len(data.get('categories', []))}")
            print(f"  Top items: {len(data.get('top_items', []))}")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ GET /stats - Error: {e}")

def test_marketplace_operations(item_id):
    """Test marketplace listing operations"""
    print("\n=== TESTING MARKETPLACE OPERATIONS ===")
    
    if not item_id:
        print("⚠ No item ID available for marketplace testing")
        return
    
    # Test list item for sale
    try:
        response = requests.put(f"{BASE_URL}/items/{item_id}/sell?price=250.0", headers=AUTH_HEADERS)
        print(f"✓ PUT /items/{item_id}/sell - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  Listed for sale at: ${data.get('price')}")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ PUT /items/{item_id}/sell - Error: {e}")
    
    # Test marketplace with items for sale
    try:
        response = requests.get(f"{BASE_URL}/marketplace")
        print(f"✓ GET /marketplace (with items) - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  Found {len(data)} items for sale")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ GET /marketplace (with items) - Error: {e}")

def test_logout():
    """Test logout functionality"""
    print("\n=== TESTING LOGOUT ===")
    
    try:
        response = requests.post(f"{BASE_URL}/auth/logout", headers=AUTH_HEADERS)
        print(f"✓ POST /auth/logout - Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"  Message: {data.get('message')}")
        else:
            print(f"  Error: {response.text}")
    except Exception as e:
        print(f"✗ POST /auth/logout - Error: {e}")

def main():
    """Run all tests"""
    print("🧪 SHARVED API BACKEND TESTING SUITE")
    print("=" * 50)
    print(f"Base URL: {BASE_URL}")
    print(f"Session Token: {SESSION_TOKEN}")
    print(f"User ID: {USER_ID}")
    print("=" * 50)
    
    # Run tests in order
    test_public_endpoints()
    
    # Test authentication first
    auth_success = test_authentication()
    if not auth_success:
        print("\n❌ Authentication failed - stopping tests")
        return
    
    # Test collection features
    item_id = test_collection_items()
    test_folders()
    
    # Test social features
    test_posts_and_social()
    
    # Test stats
    test_user_stats()
    
    # Test marketplace
    test_marketplace_operations(item_id)
    
    # Test logout
    test_logout()
    
    print("\n" + "=" * 50)
    print("🏁 TESTING COMPLETE")
    print("=" * 50)

if __name__ == "__main__":
    main()