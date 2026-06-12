package main

import (
	"fmt"
	"log"
	"net/http"
	"sync"
)

type DeviceToken struct {
	Token    string `json:"token"`
	Platform string `json:"platform"` // "ios" or "android"
}

var (
	userTokens = make(map[string][]DeviceToken)
	mu         sync.RWMutex
)

func registerTokenHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID := r.URL.Query().Get("userId")
	token := r.URL.Query().Get("token")
	platform := r.URL.Query().Get("platform")

	if userID == "" || token == "" {
		http.Error(w, "Missing userId or token", http.StatusBadRequest)
		return
	}

	mu.Lock()
	userTokens[userID] = append(userTokens[userID], DeviceToken{Token: token, Platform: platform})
	mu.Unlock()

	fmt.Fprintf(w, "Token registered for user %s", userID)
}

func sendNotificationHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID := r.URL.Query().Get("userId")
	message := r.URL.Query().Get("message")

	mu.RLock()
	tokens, ok := userTokens[userID]
	mu.RUnlock()

	if !ok || len(tokens) == 0 {
		http.Error(w, "No registered devices for user", http.StatusNotFound)
		return
	}

	// In a real implementation, this would call FCM or APNs
	for _, t := range tokens {
		log.Printf("Sending push notification to %s (%s): %s", t.Token, t.Platform, message)
	}

	fmt.Fprintf(w, "Notification sent to %d devices", len(tokens))
}

func main() {
	http.HandleFunc("/api/notification/register", registerTokenHandler)
	http.HandleFunc("/api/notification/send", sendNotificationHandler)
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintf(w, "Notification Service Online")
	})

	fmt.Println("Notification Service starting on :8082...")
	log.Fatal(http.ListenAndServe(":8082", nil))
}
