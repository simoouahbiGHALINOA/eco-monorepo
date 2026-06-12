variable "aws_region" {
  type        = string
  description = "Primary AWS region for deployment."
  default     = "us-east-1"
}

variable "project_name" {
  type        = string
  description = "Logical project name used for resource naming."
  default     = "eco"
}

variable "cluster_name" {
  type        = string
  description = "Kubernetes cluster name."
  default     = "eco-cluster"
}

variable "vpc_cidr" {
  type        = string
  description = "CIDR block for the VPC."
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  type        = list(string)
  description = "CIDR blocks for public subnets."
  default     = ["10.0.0.0/24", "10.0.1.0/24"]
}

variable "private_subnet_cidrs" {
  type        = list(string)
  description = "CIDR blocks for private subnets."
  default     = ["10.0.16.0/24", "10.0.17.0/24"]
}

variable "db_username" {
  type        = string
  description = "Postgres admin username."
  default     = "postgres"
}

variable "db_password" {
  type        = string
  description = "Postgres admin password."
  sensitive   = true
}

variable "db_name" {
  type        = string
  description = "Primary Postgres database name."
  default     = "eco_db"
}

variable "redis_node_type" {
  type        = string
  description = "Redis cluster node type."
  default     = "cache.t3.micro"
}

variable "prometheus_workspace_name" {
  type        = string
  description = "Optional Prometheus workspace name for managed monitoring."
  default     = "eco-prometheus"
}

variable "kms_key_arn" {
  type        = string
  description = "Optional KMS key ARN for database encryption."
  default     = null
}
