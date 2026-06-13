package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/gorilla/websocket"
)

func isOriginAllowed(origin string) bool {
	if origin == "" {
		return false
	}
	if origin == "http://localhost" || strings.HasPrefix(origin, "http://localhost:") {
		return true
	}
	if strings.HasSuffix(origin, ".vercel.app") {
		return true
	}

	allowedOrigins := os.Getenv("ALLOWED_ORIGINS")
	if allowedOrigins == "" {
		return false
	}
	origins := strings.Split(allowedOrigins, ",")
	for _, o := range origins {
		if o == origin {
			return true
		}
	}
	return false
}

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return isOriginAllowed(r.Header.Get("Origin"))
	},
}

type Client struct {
	Conn *websocket.Conn
	Send chan []byte
}

var clients = make(map[*Client]bool)
var broadcast = make(chan []byte)
var register = make(chan *Client)
var unregister = make(chan *Client)

func corsMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if isOriginAllowed(origin) {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Credentials", "true")
			w.Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS, PUT, DELETE")
			w.Header().Set("Access-Control-Allow-Headers", "Accept, Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, X-Requested-With, X-Tenant-Id, X-User-Id, X-Request-Id")
		}

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		next(w, r)
	}
}

func handleConnections(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("Upgrade error: %v", err)
		return
	}

	client := &Client{Conn: conn, Send: make(chan []byte, 256)}
	register <- client

	defer func() {
		unregister <- client
		conn.Close()
	}()

	for {
		_, message, err := conn.ReadMessage()
		if err != nil {
			log.Printf("Read error: %v", err)
			break
		}
		broadcast <- message
	}
}

func handleMessages() {
	for {
		select {
		case client := <-register:
			clients[client] = true
			fmt.Println("New client connected")
		case client := <-unregister:
			if _, ok := clients[client]; ok {
				delete(clients, client)
				close(client.Send)
				fmt.Println("Client disconnected")
			}
		case message := <-broadcast:
			for client := range clients {
				select {
				case client.Send <- message:
				default:
					close(client.Send)
					delete(clients, client)
				}
			}
		}
	}
}

func main() {
	go handleMessages()

	http.HandleFunc("/ws", corsMiddleware(handleConnections))
	http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		fmt.Fprintf(w, `{"status": "ok", "service": "realtime-service"}`)
	})
	http.HandleFunc("/api/realtime/broadcast", corsMiddleware(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}
		msg := r.URL.Query().Get("message")
		broadcast <- []byte(msg)
		w.WriteHeader(http.StatusOK)
		fmt.Fprintf(w, "Message broadcasted")
	}))

	fmt.Println("Realtime Service starting on :8081...")
	log.Fatal(http.ListenAndServe(":8081", nil))
}
