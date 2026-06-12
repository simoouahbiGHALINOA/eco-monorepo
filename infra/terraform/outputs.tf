output "cluster_name" {
  description = "Kubernetes cluster name."
  value       = var.cluster_name
}

output "vpc_id" {
  description = "ID of the VPC created for ECO."
  value       = aws_vpc.eco_vpc.id
}

output "public_subnet_ids" {
  description = "IDs of the public subnets."
  value       = aws_subnet.eco_public[*].id
}

output "private_subnet_ids" {
  description = "IDs of the private subnets."
  value       = aws_subnet.eco_private[*].id
}

output "postgres_endpoint" {
  description = "PostgreSQL endpoint."
  value       = aws_db_instance.eco_postgres.address
}

output "redis_endpoint" {
  description = "Redis cluster endpoint."
  value       = aws_elasticache_cluster.eco_redis.cache_nodes[0].address
}

output "eks_cluster_endpoint" {
  description = "EKS cluster API endpoint."
  value       = aws_eks_cluster.eco_eks.endpoint
}

output "kubeconfig_certificate_authority_data" {
  description = "Base64 encoded CA cert for the cluster."
  value       = aws_eks_cluster.eco_eks.certificate_authority[0].data
}
