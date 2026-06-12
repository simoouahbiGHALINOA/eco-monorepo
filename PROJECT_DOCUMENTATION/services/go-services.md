# 🦬 GO SERVICES - DETAILED DOCUMENTATION

<div align="center">

![Go](https://img.shields.io/badge/Go-00ADD8?style=for-the-badge&logo=go&logoColor=white)
![gRPC](https://img.shields.io/badge/gRPC-24A44A?style=for-the-badge&logo=grpc&logoColor=white)
![NATS](https://img.shields.io/badge/NATS-JETSTREAM-27AA5D?style=for-the-badge&logo=nats&logoColor=white)

# ⚡ HIGH-PERFORMANCE GO MICROSERVICES

### 🚀 Queue Processor • Realtime Service • Notification Service

<br/>

<img src="https://readme-typing-svg.herokuapp.com?font=Orbitron&weight=600&size=28&duration=3000&pause=800&color=00ADD8&center=true&vCenter=true&width=800&lines=High-Performance+Go+Services;Concurrent+Message+Processing;WebSocket+Real-Time;Event-Driven+Architecture" />

</div>

---

## 📑 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Queue Processor Service](#queue-processor-service)
3. [Realtime Service](#realtime-service)
4. [Notification Service](#notification-service)
5. [Common Patterns](#common-patterns)
6. [Deployment](#deployment)

---

## 1. 🔍 OVERVIEW

<div align="center>

| 📋 Service | Port | Purpose |
|---|---|---|
| **queue-processor** | 8080 | Async message queue processing |
| **realtime-service** | 8081 | WebSocket real-time communication |
| **notification-service** | 8082 | Push/Email/SMS notifications |

</div>

---

## 2. 📬 QUEUE PROCESSOR

<div align="center>

### Async Message Processing

</div>

```go
// services/go-services/queue-processor/cmd/main.go
package main

import (
    "context"
    "log"
    "os"
    "os/signal"
    "syscall"
    
    "github.com/nats-io/nats.go"
    "github.com/prometheus/client_golang/prometheus"
    "github.com/prometheus/client_golang/prometheus/promhttp"
    
    "queueprocessor/internal/consumer"
    "queueprocessor/internal/handlers"
    "queueprocessor/internal/metrics"
    "queueprocessor/internal/processor"
)

var (
    // Metrics
    messagesProcessed = prometheus.NewCounter(prometheus.CounterOpts{
        Name: "queue_processor_messages_total",
        Help: "Total number of messages processed",
    })
    processingDuration = prometheus.NewHistogram(prometheus.HistogramOpts{
        Name: "queue_processor_duration_seconds",
        Help: "Message processing duration",
        Buckets: prometheus.DefBuckets,
    })
    processingErrors = prometheus.NewCounter(prometheus.CounterOpts{
        Name: "queue_processor_errors_total",
        Help: "Total number of processing errors",
    })
)

func init() {
    prometheus.MustRegister(messagesProcessed, processingDuration, processingErrors)
}

func main() {
    // Load configuration
    cfg := config.Load()
    
    // Setup logging
    logger := logging.NewLogger(cfg.LogLevel)
    
    // Connect to NATS
    nc, err := nats.Connect(cfg.NATSURL,
        nats.Name("queue-processor"),
        nats.MaxReconnects(-1),
        nats.ReconnectWait(time.Second),
    )
    if err != nil {
        logger.Fatal("Failed to connect to NATS", "error", err)
    }
    defer nc.Close()
    
    logger.Info("Connected to NATS", "url", cfg.NATSURL)
    
    // Create JetStream context
    js, err := nc.JetStream()
    if err != nil {
        logger.Fatal("Failed to create JetStream context", "error", err)
    }
    
    // Create processor
    proc := processor.NewMessageProcessor(
        processor.WithWorkers(cfg.WorkerCount),
        processor.WithRetryAttempts(cfg.MaxRetries),
        processor.WithRetryDelay(time.Duration(cfg.RetryDelaySeconds)*time.Second),
    )
    
    // Create consumer
    cons := consumer.NewNATSConsumer(
        js,
        consumer.WithStream(cfg.StreamName),
        consumer.WithConsumer(cfg.ConsumerName),
        consumer.WithProcessor(proc),
        consumer.WithPrefetch(cfg.PrefetchCount),
    )
    
    // Start metrics server
    go func() {
        http.Handle("/metrics", promhttp.Handler())
        http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
            w.WriteHeader(http.StatusOK)
            w.Write([]byte(`{"status":"ok"}`))
        })
        log.Println("Metrics server on :9090")
        http.ListenAndServe(":9090", nil)
    }()
    
    // Handle graceful shutdown
    ctx, cancel := context.WithCancel(context.Background())
    
    sigChan := make(chan os.Signal, 1)
    signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)
    
    go func() {
        <-sigChan
        logger.Info("Shutdown signal received")
        cancel()
    }()
    
    // Start consumer
    if err := cons.Start(ctx); err != nil {
        logger.Fatal("Consumer error", "error", err)
    }
    
    logger.Info("Queue processor started")
    
    // Wait for shutdown
    <-ctx.Done()
    logger.Info("Queue processor stopped")
}
```

### Message Processor

```go
// services/go-services/queue-processor/internal/processor/processor.go
package processor

import (
    "context"
    "encoding/json"
    "fmt"
    "time"
)

type MessageProcessor struct {
    workers       int
    maxRetries    int
    retryDelay    time.Duration
    handlers      map[string]MessageHandler
}

type MessageHandler func(ctx context.Context, msg *Message) error

type Message struct {
    ID        string          `json:"id"`
    Type      string          `json:"type"`
    Payload   json.RawMessage  `json:"payload"`
    Metadata  map[string]string `json:"metadata,omitempty"`
    RetryCount int             `json:"retry_count"`
    Timestamp time.Time       `json:"timestamp"`
}

func NewMessageProcessor(opts ...Option) *MessageProcessor {
    mp := &MessageProcessor{
        workers:    10,
        maxRetries: 3,
        retryDelay: time.Second,
        handlers:   make(map[string]MessageHandler),
    }
    
    for _, opt := range opts {
        opt(mp)
    }
    
    return mp
}

func (mp *MessageProcessor) RegisterHandler(msgType string, handler MessageHandler) {
    mp.handlers[msgType] = handler
}

func (mp *MessageProcessor) Process(ctx context.Context, msg *Message) error {
    start := time.Now()
    defer func() {
        metrics.RecordDuration(time.Since(start))
    }()
    
    handler, ok := mp.handlers[msg.Type]
    if !ok {
        return fmt.Errorf("no handler for message type: %s", msg.Type)
    }
    
    err := handler(ctx, msg)
    if err != nil {
        metrics.RecordError()
        return fmt.Errorf("processing failed: %w", err)
    }
    
    metrics.RecordSuccess()
    return nil
}

func (mp *MessageProcessor) ShouldRetry(msg *Message) bool {
    return msg.RetryCount < mp.maxRetries
}

func (mp *MessageProcessor) GetRetryDelay(msg *Message) time.Duration {
    // Exponential backoff
    return mp.retryDelay * time.Duration(1<<msg.RetryCount)
}

// Option pattern for configuration
type Option func(*MessageProcessor)

func WithWorkers(count int) Option {
    return func(mp *MessageProcessor) {
        mp.workers = count
    }
}

func WithRetryAttempts(attempts int) Option {
    return func(mp *MessageProcessor) {
        mp.maxRetries = attempts
    }
}

func WithRetryDelay(delay time.Duration) Option {
    return func(mp *MessageProcessor) {
        mp.retryDelay = delay
    }
}
```

### NATS Consumer

```go
// services/go-services/queue-processor/internal/consumer/consumer.go
package consumer

import (
    "context"
    "encoding/json"
    "sync"
    "time"
    
    "github.com/nats-io/nats.go"
    "github.com/nats-io/nats.go/jetstream"
)

type NATSConsumer struct {
    js        jetstream.JetStream
    stream     string
    consumer   string
    processor  *processor.MessageProcessor
    prefetch   int
    mu         sync.Mutex
    running    bool
}

func NewNATSConsumer(
    js jetstream.JetStream,
    opts ...ConsumerOption,
) *NATSConsumer {
    nc := &NATSConsumer{
        js:       js,
        stream:   "PROCESSOR",
        consumer: "queue-processor",
        prefetch: 10,
    }
    
    for _, opt := range opts {
        opt(nc)
    }
    
    return nc
}

func (nc *NATSConsumer) Start(ctx context.Context) error {
    nc.mu.Lock()
    if nc.running {
        nc.mu.Unlock()
        return nil
    }
    nc.running = true
    nc.mu.Unlock()
    
    // Ensure stream exists
    if err := nc.ensureStream(ctx); err != nil {
        return err
    }
    
    // Create consumer if not exists
    if err := nc.ensureConsumer(ctx); err != nil {
        return err
    }
    
    // Start consuming
    return nc.consume(ctx)
}

func (nc *NATSConsumer) consume(ctx context.Context) error {
    sub, err := nc.js.Consume(
        nc.stream,
        nc.consumer,
        jetstream.PullMaxMessages(nc.prefetch),
    )
    if err != nil {
        return err
    }
    
    // Process messages concurrently
    var wg sync.WaitGroup
    
    for {
        select {
        case <-ctx.Done():
            sub.ChanClose()
            wg.Wait()
            return nil
            
        case msg, ok := <-sub.Messages():
            if !ok {
                wg.Wait()
                return nil
            }
            
            wg.Add(1)
            go func(m jetstream.Msg) {
                defer wg.Done()
                nc.handleMessage(ctx, m)
            }(msg)
        }
    }
}

func (nc *NATSConsumer) handleMessage(ctx context.Context, msg jetstream.Msg) {
    var procMsg processor.Message
    if err := json.Unmarshal(msg.Data(), &procMsg); err != nil {
        msg.Nak() // Negative acknowledgment
        return
    }
    
    // Process message
    err := nc.processor.Process(ctx, &procMsg)
    if err != nil {
        if nc.processor.ShouldRetry(&procMsg) {
            // Requeue with delay
            delay := nc.processor.GetRetryDelay(&procMsg)
            time.Sleep(delay)
            msg.NakWithDelay(time.Duration(delay))
        } else {
            // Send to dead letter queue
            msg.Term()
        }
        return
    }
    
    // Acknowledge success
    msg.Ack()
}

func (nc *NATSConsumer) ensureStream(ctx context.Context) error {
    _, err := nc.js.CreateStream(ctx, jetstream.StreamConfig{
        Name:     nc.stream,
        Subjects: []string{nc.stream + ".>"},
        Retention: jetstream.WorkQueueRetention,
        MaxBytes: 10 * 1024 * 1024 * 1024, // 10GB
    })
    return err
}

func (nc *NATSConsumer) ensureConsumer(ctx context.Context) error {
    _, err := nc.js.CreateConsumer(ctx, nc.stream, jetstream.ConsumerConfig{
        Name:           nc.consumer,
        Durable:        nc.consumer,
        AckPolicy:      jetstream.AckExplicitPolicy,
        MaxAckPending:  nc.prefetch,
    })
    return err
}

// Consumer options
type ConsumerOption func(*NATSConsumer)

func WithStream(name string) ConsumerOption {
    return func(nc *NATSConsumer) {
        nc.stream = name
    }
}

func WithConsumer(name string) ConsumerOption {
    return func(nc *NATSConsumer) {
        nc.consumer = name
    }
}

func WithProcessor(p *processor.MessageProcessor) ConsumerOption {
    return func(nc *NATSConsumer) {
        nc.processor = p
    }
}

func WithPrefetch(count int) ConsumerOption {
    return func(nc *NATSConsumer) {
        nc.prefetch = count
    }
}
```

---

## 3. 🔄 REALTIME SERVICE

<div align="center>

### WebSocket Real-Time Communication

</div>

```go
// services/go-services/realtime-service/cmd/main.go
package main

import (
    "context"
    "log"
    "net/http"
    "os"
    "os/signal"
    "syscall"
    
    "github.com/gorilla/websocket"
    "github.com/nats-io/nats.go"
    prometheus "github.com/prometheus/client_golang/prometheus/promhttp"
)

var upgrader = websocket.Upgrader{
    ReadBufferSize:  1024,
    WriteBufferSize: 1024,
    CheckOrigin: func(r *http.Request) bool {
        return true // Allow all origins in development
    },
}

type Client struct {
    ID       string
    Room     string
    Conn     *websocket.Conn
    Send     chan []byte
}

type Hub struct {
    clients    map[*Client]bool
    rooms      map[string]map[*Client]bool
    broadcast  chan *Message
    register   chan *Client
    unregister chan *Client
    mu         sync.RWMutex
}

type Message struct {
    Room    string          `json:"room,omitempty"`
    Type    string          `json:"type"`
    From    string          `json:"from,omitempty"`
    Content json.RawMessage `json:"content"`
}

func newHub() *Hub {
    return &Hub{
        clients:    make(map[*Client]bool),
        rooms:      make(map[string]map[*Client]bool),
        broadcast:  make(chan *Message, 256),
        register:   make(chan *Client),
        unregister: make(chan *Client),
    }
}

func (h *Hub) run() {
    for {
        select {
        case client := <-h.register:
            h.mu.Lock()
            h.clients[client] = true
            if client.Room != "" {
                if h.rooms[client.Room] == nil {
                    h.rooms[client.Room] = make(map[*Client]bool)
                }
                h.rooms[client.Room][client] = true
            }
            h.mu.Unlock()
            metrics.ClientConnected.Inc()
            
        case client := <-h.unregister:
            h.mu.Lock()
            if _, ok := h.clients[client]; ok {
                delete(h.clients, client)
                close(client.Send)
                
                if client.Room != "" {
                    if room, ok := h.rooms[client.Room]; ok {
                        delete(room, client)
                        if len(room) == 0 {
                            delete(h.rooms, client.Room)
                        }
                    }
                }
            }
            h.mu.Unlock()
            metrics.ClientDisconnected.Inc()
            
        case message := <-h.broadcast:
            h.mu.RLock()
            if message.Room != "" {
                // Room message
                if room, ok := h.rooms[message.Room]; ok {
                    for client := range room {
                        select {
                        case client.Send <- marshalMessage(message):
                        default:
                            close(client.Send)
                            delete(h.clients, client)
                            delete(room, client)
                        }
                    }
                }
            } else {
                // Broadcast to all
                for client := range h.clients {
                    select {
                    case client.Send <- marshalMessage(message):
                    default:
                        close(client.Send)
                        delete(h.clients, client)
                    }
                }
            }
            h.mu.RUnlock()
        }
    }
}

func marshalMessage(msg *Message) []byte {
    data, _ := json.Marshal(msg)
    return data
}

func handleWebSocket(hub *Hub, w http.ResponseWriter, r *http.Request) {
    // Get room from query parameter
    room := r.URL.Query().Get("room")
    
    // Upgrade connection
    conn, err := upgrader.Upgrade(w, r, nil)
    if err != nil {
        log.Println("Upgrade error:", err)
        return
    }
    
    client := &Client{
        ID:   generateID(),
        Room: room,
        Conn: conn,
        Send: make(chan []byte, 256),
    }
    
    hub.register <- client
    
    // Start goroutines
    go client.writePump()
    go client.readPump(hub)
}

func (c *Client) writePump() {
    defer func() {
        c.Conn.Close()
    }()
    
    for message := range c.Send {
        if err := c.Conn.WriteMessage(websocket.TextMessage, message); err != nil {
            return
        }
    }
}

func (c *Client) readPump(hub *Hub) {
    defer func() {
        hub.unregister <- c
        c.Conn.Close()
    }()
    
    for {
        _, message, err := c.Conn.ReadMessage()
        if err != nil {
            if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
                log.Printf("error: %v", err)
            }
            break
        }
        
        // Parse and broadcast message
        var msg Message
        if err := json.Unmarshal(message, &msg); err != nil {
            continue
        }
        
        msg.From = c.ID
        if c.Room != "" {
            msg.Room = c.Room
        }
        
        hub.broadcast <- &msg
    }
}

func main() {
    // Create hub
    hub := newHub()
    go hub.run()
    
    // Setup HTTP server
    mux := http.NewServeMux()
    mux.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
        handleWebSocket(hub, w, r)
    })
    mux.Handle("/metrics", promhttp.Handler())
    
    srv := &http.Server{
        Addr:    ":8081",
        Handler: mux,
    }
    
    // Graceful shutdown
    go func() {
        sigChan := make(chan os.Signal, 1)
        signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)
        <-sigChan
        
        ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
        defer cancel()
        
        srv.Shutdown(ctx)
    }()
    
    log.Println("Realtime service starting on :8081")
    srv.ListenAndServe()
}
```

---

## 4. 🔔 NOTIFICATION SERVICE

<div align="center>

### Multi-Channel Notification Delivery

</div>

```go
// services/go-services/notification-service/internal/service/notification.go
package service

import (
    "context"
    "encoding/json"
    "fmt"
    "time"
)

type NotificationService struct {
    providers  map[string]NotificationProvider
    queue      *Queue
    templates  *TemplateEngine
}

type Notification struct {
    ID        string                 `json:"id"`
    UserID    string                 `json:"user_id"`
    Type      NotificationType       `json:"type"`
    Channel   NotificationChannel   `json:"channel"`
    Title     string                 `json:"title"`
    Body      string                 `json:"body"`
    Data      map[string]interface{} `json:"data,omitempty"`
    Priority  Priority               `json:"priority"`
    Scheduled *time.Time             `json:"scheduled_at,omitempty"`
    CreatedAt time.Time             `json:"created_at"`
}

type NotificationType string
type NotificationChannel string
type Priority string

const (
    TypeOrderConfirmation NotificationType = "order_confirmation"
    TypePaymentSuccess   NotificationType = "payment_success"
    TypePaymentFailed    NotificationType = "payment_failed"
    TypeNewMessage       NotificationType = "new_message"
    TypeReminder         NotificationType = "reminder"
    
    ChannelEmail NotificationChannel = "email"
    ChannelPush   NotificationChannel = "push"
    ChannelSMS    NotificationChannel = "sms"
    
    PriorityLow    Priority = "low"
    PriorityNormal Priority = "normal"
    PriorityHigh   Priority = "high"
)

type NotificationProvider interface {
    Send(ctx context.Context, notification *Notification) error
    Validate(recipient string) bool
}

func NewNotificationService(
    queue *Queue,
    templates *TemplateEngine,
) *NotificationService {
    ns := &NotificationService{
        providers: make(map[string]NotificationProvider),
        queue:     queue,
        templates: templates,
    }
    
    // Register default providers
    ns.providers[string(ChannelEmail)] = NewEmailProvider()
    ns.providers[string(ChannelPush)] = NewPushProvider()
    ns.providers[string(ChannelSMS)] = NewSMSProvider()
    
    return ns
}

func (ns *NotificationService) Send(ctx context.Context, notification *Notification) error {
    // Validate
    provider, ok := ns.providers[string(notification.Channel)]
    if !ok {
        return fmt.Errorf("unsupported channel: %s", notification.Channel)
    }
    
    // Render template
    rendered, err := ns.templates.Render(notification)
    if err != nil {
        return err
    }
    notification.Title = rendered.Title
    notification.Body = rendered.Body
    
    // Queue for processing
    return ns.queue.Enqueue(ctx, notification)
}

func (ns *NotificationService) SendBatch(ctx context.Context, notifications []*Notification) error {
    for _, n := range notifications {
        if err := ns.Send(ctx, n); err != nil {
            return err
        }
    }
    return nil
}

func (ns *NotificationService) Schedule(ctx context.Context, notification *Notification, at time.Time) error {
    notification.Scheduled = &at
    return ns.queue.Schedule(ctx, notification, at.Sub(time.Now()))
}

func (ns *NotificationService) Cancel(id string) error {
    return ns.queue.Remove(id)
}

// Email Provider
type EmailProvider struct {
    smtpHost string
    smtpPort int
    username string
    password string
    from     string
}

func NewEmailProvider() *EmailProvider {
    return &EmailProvider{
        smtpHost: os.Getenv("SMTP_HOST"),
        smtpPort: 587,
        username: os.Getenv("SMTP_USERNAME"),
        password: os.Getenv("SMTP_PASSWORD"),
        from:     os.Getenv("SMTP_FROM"),
    }
}

func (p *EmailProvider) Send(ctx context.Context, notification *Notification) error {
    // Get user email
    email := getUserEmail(notification.UserID)
    if email == "" {
        return fmt.Errorf("user email not found: %s", notification.UserID)
    }
    
    // Create email message
    msg := fmt.Sprintf("To: %s\r\n"+
        "From: %s\r\n"+
        "Subject: %s\r\n"+
        "\r\n"+
        "%s", email, p.from, notification.Title, notification.Body)
    
    // Send via SMTP
    return sendSMTP(email, []byte(msg))
}

func (p *EmailProvider) Validate(recipient string) bool {
    return isValidEmail(recipient)
}

// Push Provider
type PushProvider struct {
    fcmKey string
}

func NewPushProvider() *PushProvider {
    return &PushProvider{
        fcmKey: os.Getenv("FCM_SERVER_KEY"),
    }
}

func (p *PushProvider) Send(ctx context.Context, notification *Notification) error {
    // Get device tokens
    tokens := getUserDeviceTokens(notification.UserID)
    
    // Send to each device
    for _, token := range tokens {
        err := sendFCM(token, map[string]interface{}{
            "title": notification.Title,
            "body":  notification.Body,
            "data":  notification.Data,
        })
        if err != nil {
            log.Printf("Failed to send push to %s: %v", token, err)
        }
    }
    
    return nil
}

func (p *PushProvider) Validate(recipient string) bool {
    return len(recipient) > 0 // FCM tokens are variable length
}

// SMS Provider
type SMSProvider struct {
    twilioSID   string
    twilioToken string
    fromNumber  string
}

func NewSMSProvider() *SMSProvider {
    return &SMSProvider{
        twilioSID:   os.Getenv("TWILIO_SID"),
        twilioToken: os.Getenv("TWILIO_TOKEN"),
        fromNumber:  os.Getenv("TWILIO_FROM"),
    }
}

func (p *SMSProvider) Send(ctx context.Context, notification *Notification) error {
    phone := getUserPhone(notification.UserID)
    if phone == "" {
        return fmt.Errorf("user phone not found: %s", notification.UserID)
    }
    
    return sendTwilio(phone, notification.Body)
}

func (p *SMSProvider) Validate(recipient string) bool {
    return isValidPhone(recipient)
}
```

---

## 5. 🔄 COMMON PATTERNS

<div align="center>

### Shared Patterns

</div>

```go
// services/go-services/internal/metrics/metrics.go
package metrics

import (
    "github.com/prometheus/client_golang/prometheus"
)

var (
    // Client metrics
    ClientConnected = prometheus.NewCounter(prometheus.CounterOpts{
        Name: "realtime_clients_connected_total",
        Help: "Total number of connected clients",
    })
    
    ClientDisconnected = prometheus.NewCounter(prometheus.CounterOpts{
        Name: "realtime_clients_disconnected_total",
        Help: "Total number of disconnected clients",
    })
    
    // Message metrics
    MessagesReceived = prometheus.NewCounter(prometheus.CounterOpts{
        Name: "realtime_messages_received_total",
        Help: "Total number of messages received",
    })
    
    MessagesSent = prometheus.NewCounter(prometheus.CounterOpts{
        Name: "realtime_messages_sent_total",
        Help: "Total number of messages sent",
    })
    
    // Latency histogram
    MessageLatency = prometheus.NewHistogram(prometheus.HistogramOpts{
        Name:    "realtime_message_latency_seconds",
        Help:    "Message delivery latency",
        Buckets: prometheus.DefBuckets,
    })
)

func RecordDuration(d time.Duration) {
    MessageLatency.Observe(d.Seconds())
}

func RecordError() {
    // Record error metric
}

func RecordSuccess() {
    // Record success metric
}
```

---

<div align="center>

## 🏆 GO SERVICES DOCUMENTATION COMPLETE

### High-Performance • Concurrent • Event-Driven

</div>