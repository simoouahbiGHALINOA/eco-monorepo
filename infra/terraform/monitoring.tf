resource "aws_cloudwatch_log_group" "eco_app_logs" {
  name              = "/aws/eco/applications"
  retention_in_days = 14
  tags = {
    Name = "eco-app-logs"
  }
}

resource "aws_cloudwatch_metric_alarm" "eco_api_high_cpu" {
  alarm_name          = "eco-api-high-cpu"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/EKS/ContainerInsights"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "Trigger when ECO API CPU utilization remains high."
  dimensions = {
    ClusterName = aws_eks_cluster.eco_eks.name
  }
}

resource "aws_cloudwatch_metric_alarm" "eco_postgres_high_cpu" {
  alarm_name          = "eco-postgres-high-cpu"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/RDS"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "Trigger when ECO Postgres CPU utilization remains high."
  dimensions = {
    DBInstanceIdentifier = aws_db_instance.eco_postgres.id
  }
}

resource "aws_cloudwatch_metric_alarm" "eco_redis_high_cpu" {
  alarm_name          = "eco-redis-high-cpu"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ElastiCache"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "Trigger when ECO Redis CPU utilization remains high."
  dimensions = {
    CacheClusterId = aws_elasticache_cluster.eco_redis.id
  }
}
