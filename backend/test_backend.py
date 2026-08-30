import requests
import time

BASE_URL = "http://127.0.0.1:8000"

def test_health():
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"Health Check: {response.status_code} - {response.json()}")
    except Exception as e:
        print(f"Health Check Failed: {e}")

def test_ask():
    questions = [
        "What are the rules for general meetings?",
        "How are elections conducted for a cooperative society?",
        "What is the procedure for auditing accounts?",
        "Can a member be expelled from the society? If so, how?",
        "What are the conditions for winding up a society?"
    ]
    
    for i, q in enumerate(questions):
        print(f"\n--- Question {i+1}: {q} ---")
        try:
            response = requests.post(f"{BASE_URL}/ask", json={"question": q})
            if response.status_code == 200:
                data = response.json()
                print(f"Answer: {data.get('answer')}")
                print(f"Cited Section: {data.get('cited_section')}")
            else:
                print(f"Error {response.status_code}: {response.text}")
        except Exception as e:
            print(f"Request Failed: {e}")
        time.sleep(1)  # small delay to prevent rate limiting

if __name__ == "__main__":
    test_health()
    test_ask()
