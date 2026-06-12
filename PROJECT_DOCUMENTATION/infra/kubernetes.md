# ☁️ INFRASTRUCTURE - DETAILED DOCUMENTATION

<div align="center">

![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-7B42BC?style=for-the-badge&logo=terraform&logoColor=white)
![Ansible](https://img.shields.io/badge/Ansible-EE0000?style=for-the-badge&logo=ansible&logoColor=white)

# 🏗️ INFRASTRUCTURE AS CODE

### 🚀 Docker • Kubernetes • Terraform • Ansible • ArgoCD

<br/>

<img src="https://readme-typing-svg.herokuapp.com?font=Orbitron&weight=600&size=28&duration=3000&pause=800&color=3B82F6&center=true&vCenter=true&width=800&lines=Infrastructure+as+Code;GitOps+Deployment;Container+Orchestration;Multi-Cloud+Provisioning" />

</div>

---

## 📑 TABLE OF CONTENTS

1. [Docker Compose](#docker-compose)
2. [Kubernetes](#kubernetes)
3. [Ansible](#ansible)
4. [ArgoCD](#argocd)
5. [Observability](#observability)
6. [Deployment](#deployment)

---

## 1. 🐳 DOCKER COMPOSE

<div align="center>

### Complete Infrastructure Stack

</div>

```yaml
# docker-compose.yml - Complete Development Environment
version: '3.8'

services:
  # ============================================
  # CORE DATABASES
  # ============================================
  
  postgres:
    image: postgres:16-alpine
    container_name: eco-postgres
    restart: always
    environment:
      POSTGRES_USER: ${DB_USER:-postgres}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-postgres}
      POSTGRES_DB: ${DB_NAME:-eco_db}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - eco-network
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 4GB
        reservations:
          cpus: '0.5'
          memory: 1GB

  mongodb:
    image: mongo:6
    container_name: eco-mongodb
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_USER:-admin}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD:-password}
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
    healthcheck:
      test: echo 'db.runCommand("ping").ok' | mongosh localhost:27017/test --quiet
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - eco-network

  redis:
    image: redis:7-alpine
    container_name: eco-redis
    restart: always
    command: redis-server --appendonly yes --maxmemory 2gb --maxmemory-policy allkeys-lru
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - eco-network
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 2GB

  qdrant:
    image: qdrant/qdrant:latest
    container_name: eco-qdrant
    restart: always
    ports:
      - "6333:6333"  # REST API
      - "6334:6334"  # gRPC
    volumes:
      - qdrant_data:/qdrant/storage
    healthcheck:
      test: curl -f http://localhost:6333/health || exit 1
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - eco-network

  # ============================================
  # MESSAGE BROKER
  # ============================================
  
  nats:
    image: nats:latest
    container_name: eco-nats
    restart: always
    command: [
      "-js",  # JetStream enabled
      "-c", "/etc/nats/nats-server.conf"
    ]
    ports:
      - "4222:4222"  # Client connections
      - "8222:8222"  # Monitoring
      - "6222:6222"  # Cluster port
    volumes:
      - nats_data:/data
      - ./infra/observability/nats-server.conf:/etc/nats/nats-server.conf
    healthcheck:
      test: ["CMD", "nats-server", "--version"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - eco-network

  # ============================================
  # OBSERVABILITY STACK
  # ============================================
  
  prometheus:
    image: prom/prometheus:latest
    container_name: eco-prometheus
    restart: always
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--web.console.libraries=/etc/prometheus/console_libraries'
      - '--web.console.templates=/etc/prometheus/consoles'
      - '--web.enable-lifecycle'
    ports:
      - "9090:9090"
    volumes:
      - prometheus_data:/prometheus
      - ./infra/observability/prometheus.yml:/etc/prometheus/prometheus.yml
      - ./infra/observability/rules:/etc/prometheus/rules
    networks:
      - eco-network

  grafana:
    image: grafana/grafana:latest
    container_name: eco-grafana
    restart: always
    environment:
      - GF_SECURITY_ADMIN_USER=admin
      - GF_SECURITY_ADMIN_PASSWORD=${GRAFANA_PASSWORD:-admin}
      - GF_USERS_ALLOW_SIGN_UP=false
      - GF_INSTALL_PLUGINS=grafana-clock-panel,grafana-piechart-panel
      - GF_FEATURE_TOGGLES_ENABLE=publicDashboards
    ports:
      - "3001:3000"
    volumes:
      - grafana_data:/var/lib/grafana
      - ./infra/observability/provisioning:/etc/grafana/provisioning
    depends_on:
      - prometheus
      - loki
      - jaeger
    networks:
      - eco-network

  loki:
    image: grafana/loki:latest
    container_name: eco-loki
    restart: always
    command: -config.file=/etc/loki/local-config.yaml
    ports:
      - "3100:3100"
    volumes:
      - loki_data:/loki
      - ./infra/observability/loki-config.yaml:/etc/loki/local-config.yaml
    networks:
      - eco-network

  jaeger:
    image: jaegertracing/all-in-one:latest
    container_name: eco-jaeger
    restart: always
    environment:
      - COLLECTOR_OTLP_ENABLED=true
    ports:
      - "16686:16686"  # UI
      - "4317:4317"    # OTLP gRPC
      - "4318:4318"    # OTLP HTTP
    healthcheck:
      test: ["CMD", "wget", "-O", "-", "http://localhost:16686"]
      interval: 30s
      timeout: 10s
      retries: 3
    networks:
      - eco-network

  # ============================================
  # PYTHON AI SERVICES
  # ============================================
  
  ai-worker:
    build:
      context: ./services/python-services/ai-worker
      dockerfile: Dockerfile
    container_name: eco-ai-worker
    restart: always
    ports:
      - "8000:8000"
    environment:
      - NODE_ENV=production
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - OLLAMA_ENDPOINT=http://host.docker.internal:11434
      - QDRANT_URL=http://qdrant:6333
      - REDIS_URL=redis://redis:6379
      - NATS_URL=nats://nats:4222
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317
    depends_on:
      qdrant:
        condition: service_healthy
      redis:
        condition: service_healthy
      nats:
        condition: service_healthy
    networks:
      - eco-network
    deploy:
      resources:
        limits:
          cpus: '4'
          memory: 8GB
        reservations:
          cpus: '1'
          memory: 2GB

  rag-service:
    build:
      context: ./services/python-services/rag-service
      dockerfile: Dockerfile
    container_name: eco-rag-service
    restart: always
    ports:
      - "8003:8003"
    environment:
      - QDRANT_URL=http://qdrant:6333
      - REDIS_URL=redis://redis:6379
      - NATS_URL=nats://nats:4222
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317
    depends_on:
      qdrant:
        condition: service_healthy
    networks:
      - eco-network

  search-service:
    build:
      context: ./services/python-services/search-service
      dockerfile: Dockerfile
    container_name: eco-search-service
    restart: always
    ports:
      - "8002:8002"
    environment:
      - QDRANT_URL=http://qdrant:6333
      - POSTGRES_URL=postgresql://postgres:postgres@postgres:5432/eco_db
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317
    depends_on:
      qdrant:
        condition: service_healthy
      postgres:
        condition: service_healthy
    networks:
      - eco-network

  media-processor:
    build:
      context: ./services/python-services/media-processor
      dockerfile: Dockerfile
    container_name: eco-media-processor
    restart: always
    ports:
      - "8001:8001"
    environment:
      - S3_ENDPOINT=${S3_ENDPOINT:-http://localhost:9000}
      - S3_ACCESS_KEY=${S3_ACCESS_KEY:-minioadmin}
      - S3_SECRET_KEY=${S3_SECRET_KEY:-minioadmin}
      - S3_BUCKET=media
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317
    volumes:
      - media_storage:/data
    networks:
      - eco-network
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 4GB

  # ============================================
  # GO SERVICES
  # ============================================
  
  queue-processor:
    build:
      context: ./services/go-services/queue-processor
      dockerfile: Dockerfile
    container_name: eco-queue-processor
    restart: always
    ports:
      - "8080:8080"
    environment:
      - NATS_URL=nats://nats:4222
      - POSTGRES_URL=postgresql://postgres:postgres@postgres:5432/eco_db
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317
      - PROMETHEUS_PORT=9091
    depends_on:
      nats:
        condition: service_healthy
      postgres:
        condition: service_healthy
    networks:
      - eco-network

  realtime-service:
    build:
      context: ./services/go-services/realtime-service
      dockerfile: Dockerfile
    container_name: eco-realtime-service
    restart: always
    ports:
      - "8081:8081"
    environment:
      - NATS_URL=nats://nats:4222
      - REDIS_URL=redis://redis:6379
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317
      - PROMETHEUS_PORT=9092
    depends_on:
      nats:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - eco-network

  notification-service:
    build:
      context: ./services/go-services/notification-service
      dockerfile: Dockerfile
    container_name: eco-notification-service
    restart: always
    ports:
      - "8082:8082"
    environment:
      - NATS_URL=nats://nats:4222
      - SMTP_HOST=${SMTP_HOST:-smtp.example.com}
      - SMTP_PORT=${SMTP_PORT:-587}
      - SMTP_USER=${SMTP_USER}
      - SMTP_PASSWORD=${SMTP_PASSWORD}
      - FCM_SERVER_KEY=${FCM_SERVER_KEY}
      - TWILIO_SID=${TWILIO_SID}
      - TWILIO_TOKEN=${TWILIO_TOKEN}
      - TWILIO_FROM=${TWILIO_FROM}
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317
    depends_on:
      nats:
        condition: service_healthy
    networks:
      - eco-network

  # ============================================
  # BUSINESS SERVICES
  # ============================================
  
  billing-service:
    build:
      context: ./services/billing-service
      dockerfile: Dockerfile
    container_name: eco-billing-service
    restart: always
    ports:
      - "8085:8080"
    environment:
      - STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
      - STRIPE_WEBHOOK_SECRET=${STRIPE_WEBHOOK_SECRET}
      - DATABASE_URL=postgresql://postgres:postgres@postgres:5432/eco_db
      - CLIENT_URL=${CLIENT_URL:-http://localhost:3000}
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - eco-network

  # ============================================
  # API GATEWAY
  # ============================================
  
  gateway:
    build:
      context: ./services/gateway
      dockerfile: Dockerfile
    container_name: eco-gateway
    restart: always
    ports:
      - "80:80"
      - "443:443"
    environment:
      - NGINX_HOST=localhost
      - NGINX_PORT=80
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4317
      - PROMETHEUS_PORT=9094
    depends_on:
      - ai-worker
      - queue-processor
      - realtime-service
      - notification-service
      - search-service
    volumes:
      - ./services/gateway/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./services/gateway/ssl:/etc/nginx/ssl:ro
    networks:
      - eco-network

# ============================================
# NETWORKS
# ============================================

networks:
  eco-network:
    driver: bridge
    ipam:
      driver: default
      config:
        - subnet: 172.28.0.0/16

# ============================================
# VOLUMES
# ============================================

volumes:
  postgres_data:
    driver: local
  mongo_data:
    driver: local
  redis_data:
    driver: local
  qdrant_data:
    driver: local
  nats_data:
    driver: local
  prometheus_data:
    driver: local
  grafana_data:
    driver: local
  loki_data:
    driver: local
  media_storage:
    driver: local
```

---

## 2. ☸️ KUBERNETES

<div align="center>

### K8s Deployment Manifests

</div>

```yaml
# infra/kubernetes/base/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ai-worker
  namespace: eco-system
  labels:
    app: ai-worker
    tier: backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ai-worker
  template:
    metadata:
      labels:
        app: ai-worker
        tier: backend
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/port: "8000"
        prometheus.io/path: "/metrics"
    spec:
      serviceAccountName: eco-service-account
      
      # Pod anti-affinity for high availability
      affinity:
        podAntiAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
            - weight: 100
              podAffinityTerm:
                labelSelector:
                  matchExpressions:
                    - key: app
                      operator: In
                      values:
                        - ai-worker
                topologyKey: kubernetes.io/hostname
      
      # Graceful termination
      terminationGracePeriodSeconds: 30
      
      # Init container for warmup
      initContainers:
        - name: model-cache
          image: ai-worker:latest
          command: ["python", "-c", "from core.models import ModelManager; ModelManager.preload()"]
          resources:
            requests:
              memory: "1Gi"
              cpu: "500m"
      
      containers:
        - name: ai-worker
          image: ai-worker:latest
          imagePullPolicy: Always
          
          ports:
            - name: http
              containerPort: 8000
              protocol: TCP
            - name: metrics
              containerPort: 9090
              protocol: TCP
          
          env:
            - name: OPENAI_API_KEY
              valueFrom:
                secretKeyRef:
                  name: ai-worker-secrets
                  key: openai-api-key
            - name: QDRANT_URL
              value: "http://qdrant:6333"
            - name: NATS_URL
              value: "nats://nats:4222"
          
          resources:
            requests:
              memory: "2Gi"
              cpu: "1000m"
              nvidia.com/gpu: "1"
            limits:
              memory: "8Gi"
              cpu: "4000m"
              nvidia.com/gpu: "1"
          
          # Liveness and readiness probes
          livenessProbe:
            httpGet:
              path: /health
              port: http
            initialDelaySeconds: 30
            periodSeconds: 10
            failureThreshold: 3
          
          readinessProbe:
            httpGet:
              path: /ready
              port: http
            initialDelaySeconds: 5
            periodSeconds: 5
            failureThreshold: 3
          
          # Volume mounts
          volumeMounts:
            - name: model-cache
              mountPath: /models
            - name: tmp
              mountPath: /tmp
          
          # Security context
          securityContext:
            runAsNonRoot: true
            runAsUser: 1001
            fsGroup: 1001
            readOnlyRootFilesystem: true
            capabilities:
              drop:
                - ALL
          
          # Environment variables from configmap
          envFrom:
            - configMapRef:
                name: ai-worker-config
      
      volumes:
        - name: model-cache
          persistentVolumeClaim:
            claimName: model-cache-pvc
        - name: tmp
          emptyDir:
            medium: Memory
            sizeLimit: 1Gi
      
      # Pod disruption budget for rolling updates
      strategy:
        type: RollingUpdate
        rollingUpdate:
          maxSurge: 1
          maxUnavailable: 0
```

### Service Definition

```yaml
# infra/kubernetes/base/service.yaml
apiVersion: v1
kind: Service
metadata:
  name: ai-worker
  namespace: eco-system
  labels:
    app: ai-worker
spec:
  type: ClusterIP
  
  selector:
    app: ai-worker
  
  ports:
    - name: http
      port: 8000
      targetPort: 8000
      protocol: TCP
    - name: metrics
      port: 9090
      targetPort: 9090
      protocol: TCP
  
  # Session affinity for WebSocket connections
  sessionAffinity: ClientIP
  sessionAffinityConfig:
    clientIP:
      timeoutSeconds: 10800
```

### Horizontal Pod Autoscaler

```yaml
# infra/kubernetes/base/hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: ai-worker-hpa
  namespace: eco-system
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ai-worker
  
  minReplicas: 2
  maxReplicas: 20
  
  metrics:
    # CPU-based scaling
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    
    # Memory-based scaling
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
    
    # Custom metric - queue depth
    - type: Pods
      pods:
        metric:
          name: nats_queue_depth
        target:
          type: AverageValue
          averageValue: "100"
  
  # Scaling behavior
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 60
      policies:
        - type: Percent
          value: 100
          periodSeconds: 15
        - type: Pods
          value: 4
          periodSeconds: 60
      selectPolicy: Max
    
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Percent
          value: 10
          periodSeconds: 60
        - type: Pods
          value: 2
          periodSeconds: 120
      selectPolicy: Max
```

### Ingress with TLS

```yaml
# infra/kubernetes/base/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: eco-ingress
  namespace: eco-system
  annotations:
    kubernetes.io/ingress.class: nginx
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    nginx.ingress.kubernetes.io/proxy-body-size: "100m"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "3600"
    nginx.ingress.kubernetes.io/proxy-write-timeout: "3600"
    nginx.ingress.kubernetes.io/websocket-services: "realtime-service"
    nginx.ingress.kubernetes.io/upstream-hash-by: "$remote_addr"
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  tls:
    - hosts:
        - api.hyperscale-ai.os
        - console.hyperscale-ai.os
      secretName: eco-tls-secret
  
  rules:
    - host: api.hyperscale-ai.os
      http:
        paths:
          - path: /ai
            pathType: Prefix
            backend:
              service:
                name: ai-worker
                port:
                  number: 8000
          
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: gateway
                port:
                  number: 80
          
          - path: /ws
            pathType: Prefix
            backend:
              service:
                name: realtime-service
                port:
                  number: 8081
    
    - host: console.hyperscale-ai.os
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 3000
```

---

## 3. 🐧 ANSIBLE

<div align="center>

### Configuration Management

</div>

```yaml
# infra/ansible/playbook.yml
---
- name: Provision Hyperscale AI OS Infrastructure
  hosts: all
  become: true
  gather_facts: true
  vars:
    docker_version: "24.0.7"
    kubernetes_version: "1.28.0"
    nfs_server: "{{ hostvars['nfs']['ansible_host'] }}"
  
  tasks:
    # ============================================
    # COMMON SETUP
    # ============================================
    
    - name: Update apt cache
      apt:
        update_cache: yes
        cache_valid_time: 3600
      when: ansible_os_family == "Debian"
    
    - name: Install common packages
      package:
        name:
          - curl
          - wget
          - git
          - vim
          - htop
          - net-tools
          - python3
          - python3-pip
        state: present
    
    # ============================================
    # DOCKER SETUP
    # ============================================
    
    - name: Install Docker dependencies
      apt:
        name:
          - apt-transport-https
          - ca-certificates
          - gnupg
          - lsb-release
        state: present
      when: ansible_os_family == "Debian"
    
    - name: Add Docker GPG key
      apt_key:
        url: https://download.docker.com/linux/ubuntu/gpg
        state: present
    
    - name: Add Docker repository
      apt_repository:
        repo: "deb [arch=amd64] https://download.docker.com/linux/{{ ansible_distribution | lower }} {{ ansible_distribution_version }} stable"
        state: present
    
    - name: Install Docker
      package:
        name:
          - docker-ce
          - docker-ce-cli
          - containerd.io
          - docker-buildx-plugin
          - docker-compose-plugin
        state: present
    
    - name: Start and enable Docker
      systemd:
        name: docker
        state: started
        enabled: yes
    
    - name: Add user to docker group
      user:
        name: "{{ ansible_user }}"
        groups: docker
        append: yes
    
    # ============================================
    # KUBERNETES SETUP
    # ============================================
    
    - name: Install Kubernetes tools
      package:
        name:
          - kubelet
          - kubeadm
          - kubectl
        state: present
      when: "'k8s' in group_names"
    
    - name: Disable swap
      command: swapoff -a
      when: ansible_swaptotal_mb > 0
    
    - name: Remove swap from fstab
      lineinfile:
        path: /etc/fstab
        regexp: swap
        state: absent
      when: ansible_swaptotal_mb > 0
    
    - name: Load br_netfilter module
      modprobe:
        name: br_netfilter
        state: present
    
    - name: Configure sysctl for Kubernetes
      sysctl:
        name: net.bridge.bridge-nf-call-iptables
        value: "1"
        state: present
        sysctl_file: /etc/sysctl.d/k8s.conf
    
    # ============================================
    # MONITORING SETUP
    # ============================================
    
    - name: Create monitoring directories
      file:
        path: "{{ item }}"
        state: directory
        mode: '0755'
      loop:
        - /opt/monitoring
        - /opt/monitoring/logs
        - /opt/monitoring/config
    
    - name: Setup node exporter
      docker_container:
        name: node-exporter
        image: prom/node-exporter:latest
        restart_policy: always
        network_mode: host
        volumes:
          - /:/rootfs:ro
          - /sys:/sys:ro
          - /proc:/proc:ro
        command:
          - '--path.procfs=/host/proc'
          - '--path.sysfs=/host/sys'
          - '--collector.filesystem.mount-points-exclude=^/(sys|proc|dev|host|etc)($$|/)'
    
    # ============================================
    # SECURITY HARDENING
    # ============================================
    
    - name: Configure fail2ban
      apt:
        name: fail2ban
        state: present
    
    - name: Setup UFW firewall
      ufw:
        policy: deny
        state: enabled
    
    - name: Allow SSH through firewall
      ufw:
        rule: allow
        port: '22'
        proto: tcp
    
    - name: Allow HTTP/HTTPS
      ufw:
        rule: allow
        port: '80'
        proto: tcp
      ufw:
        rule: allow
        port: '443'
        proto: tcp

# infra/ansible/roles/docker/tasks/main.yml
---
- name: Install Docker CE
  apt:
    name:
      - docker-ce
      - docker-ce-cli
      - containerd.io
    state: present
    update_cache: yes

- name: Ensure Docker service is running
  systemd:
    name: docker
    state: started
    enabled: yes

- name: Add Docker daemon config
  template:
    src: daemon.json.j2
    dest: /etc/docker/daemon.json
    mode: '0644'
  notify: restart docker

- name: Configure Docker log rotation
  template:
    src: log-rotate.j2
    dest: /etc/logrotate.d/docker
    mode: '0644'

handlers:
  - name: restart docker
    systemd:
      name: docker
      state: restarted
```

---

## 4. 🚀 ARGOCD

<div align="center>

### GitOps Deployment

</div>

```yaml
# infra/argocd/applications/ai-services.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: ai-services
  namespace: argocd
  finalizers:
    - resources-finalizer.argocd.argoproj.io
spec:
  project: default
  
  source:
    repoURL: https://github.com/hyperscale-ai/hyperscale-global-ai-os
    targetRevision: main
    path: infra/kubernetes/overlays/production/ai-services
  
  destination:
    server: https://kubernetes.default.svc
    namespace: eco-system
  
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
      allowEmpty: false
    
    retry:
      limit: 5
      backoff:
        duration: 5s
        factor: 2
        maxDuration: 3m
  
  ignoreDifferences:
    - group: apps
      kind: Deployment
      jsonPointers:
        - /spec/replicas
  
  revisionHistoryLimit: 10

---
# infra/argocd/applicationsets/microservices.yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: microservices
  namespace: argocd
spec:
  generators:
    - matrix:
        generators:
          - git:
              repoURL: https://github.com/hyperscale-ai/hyperscale-global-ai-os
              revision: main
              directories:
                - path: services/*
          
          - clusters:
              values:
                namespace: eco-system
  
  template:
    metadata:
      name: '{{ path.basename }}'
      labels:
        app: '{{ path.basename }}'
    spec:
      project: default
      
      source:
        repoURL: https://github.com/hyperscale-ai/hyperscale-global-ai-os
        targetRevision: main
        path: '{{ path }}/k8s'
      
      destination:
        server: '{{ server }}'
        namespace: '{{ values.namespace }}'
      
      syncPolicy:
        automated:
          prune: true
          selfHeal: true
      
      ignoreDifferences:
        - group: apps
          kind: Deployment
          jsonPointers:
            - /spec/replicas
```

---

## 5. 📊 OBSERVABILITY

<div align="center>

### Prometheus Configuration

</div>

```yaml
# infra/observability/prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s
  external_labels:
    cluster: 'hyperscale-ai-os'
    environment: 'production'

alerting:
  alertmanagers:
    - static_configs:
        - targets:
            - alertmanager:9093

rule_files:
  - '/etc/prometheus/rules/*.yml'

scrape_configs:
  # Prometheus itself
  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']
        labels:
          service: 'prometheus'

  # Node Exporter
  - job_name: 'node'
    static_configs:
      - targets: ['node-exporter:9100']
        labels:
          service: 'node'

  # Kubernetes APIs
  - job_name: 'kubernetes-apiservers'
    kubernetes_sd_configs:
      - role: endpoints
    scheme: https
    tls_config:
      ca_file: /var/run/secrets/kubernetes.io/serviceaccount/ca.crt
    bearer_token_file: /var/run/secrets/kubernetes.io/serviceaccount/token
    relabel_configs:
      - source_labels: [__meta_kubernetes_namespace]
        action: keep
        regex: default
      - source_labels: [__meta_kubernetes_endpointslice_name]
        action: keep
        regex: kubernetes

  # Kubernetes pods
  - job_name: 'kubernetes-pods'
    kubernetes_sd_configs:
      - role: pod
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: "true"
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_path]
        action: replace
        target_label: __metrics_path__
        regex: (.+)
      - source_labels: [__address__, __meta_kubernetes_pod_annotation_prometheus_io_port]
        action: replace
        regex: ([^:]+)(?::\d+)?;(\d+)
        replacement: $1:$2
        target_label: __address__
      - action: labelmap
        regex: __meta_kubernetes_pod_label_(.+)
      - source_labels: [__meta_kubernetes_namespace]
        action: replace
        target_label: namespace
      - source_labels: [__meta_kubernetes_pod_name]
        action: replace
        target_label: pod

  # AI Worker metrics
  - job_name: 'ai-worker'
    kubernetes_sd_configs:
      - role: pod
        namespaces:
          names:
            - eco-system
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_label_app]
        action: keep
        regex: ai-worker
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_port]
        action: replace
        target_label: __metrics_path__
        replacement: /metrics

  # NATS metrics
  - job_name: 'nats'
    static_configs:
      - targets: ['nats:8222']
        labels:
          service: 'nats'
          tier: 'messaging'

  # PostgreSQL metrics
  - job_name: 'postgres'
    static_configs:
      - targets: ['postgres-exporter:9187']
        labels:
          service: 'postgres'
          tier: 'database'

  # Redis metrics
  - job_name: 'redis'
    static_configs:
      - targets: ['redis-exporter:9121']
        labels:
          service: 'redis'
          tier: 'cache'
```

---

## 6. 🚀 DEPLOYMENT

<div align="center>

### Complete Deployment Workflow

</div>

```bash
#!/bin/bash
# scripts/deploy.sh - Complete deployment script

set -euo pipefail

# Configuration
NAMESPACE="eco-system"
REGISTRY="ghcr.io/hyperscale-ai"
TAG="${1:-latest}"
ENVIRONMENT="${2:-staging}"

echo "🚀 Deploying Hyperscale AI OS"
echo "   Tag: $TAG"
echo "   Environment: $ENVIRONMENT"

# Step 1: Build and push images
echo "📦 Building Docker images..."
docker compose build --parallel

echo "🔖 Tagging images..."
for service in ai-worker rag-service search-service media-processor queue-processor realtime-service notification-service billing-service gateway web api; do
    docker tag "eco-$service:latest" "$REGISTRY/eco-$service:$TAG"
    docker push "$REGISTRY/eco-$service:$TAG"
done

# Step 2: Update Kubernetes manifests
echo "📝 Updating Kubernetes manifests..."
sed -i "s/image: eco-/image: $REGISTRY\/eco-/g" infra/kubernetes/overlays/$ENVIRONMENT/*.yaml
sed -i "s/:latest/:$TAG/g" infra/kubernetes/overlays/$ENVIRONMENT/*.yaml

# Step 3: Apply to Kubernetes
echo "☸️  Applying to Kubernetes..."
kubectl config use-context "$ENVIRONMENT"

kubectl apply -k infra/kubernetes/overlays/$ENVIRONMENT

# Step 4: Wait for rollout
echo "⏳ Waiting for rollout..."
kubectl rollout status deployment/ai-worker -n $NAMESPACE --timeout=300s
kubectl rollout status deployment/api -n $NAMESPACE --timeout=300s
kubectl rollout status deployment/gateway -n $NAMESPACE --timeout=300s

# Step 5: Verify deployment
echo "✅ Verifying deployment..."
kubectl get pods -n $NAMESPACE

# Step 6: Run smoke tests
echo "🧪 Running smoke tests..."
curl -f https://api.hyperscale-ai.os/health || exit 1
curl -f https://api.hyperscale-ai.os/api/v1/health || exit 1

echo "🎉 Deployment complete!"
```

---

<div align="center>

## 🏆 INFRASTRUCTURE DOCUMENTATION COMPLETE

### Docker • Kubernetes • Ansible • ArgoCD • Observability

</div>