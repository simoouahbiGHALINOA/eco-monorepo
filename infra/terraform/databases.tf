resource "aws_db_subnet_group" "eco_db_subnet" {
  name       = "${var.project_name}-db-subnet-group"
  subnet_ids = aws_subnet.eco_private[*].id

  tags = {
    Name = "${var.project_name}-db-subnet-group"
  }
}

resource "aws_security_group" "eco_db_sg" {
  name        = "${var.project_name}-db-sg"
  description = "Security group for ECO Postgres and Redis"
  vpc_id      = aws_vpc.eco_vpc.id

  ingress {
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = [var.vpc_cidr]
  }

  ingress {
    from_port   = 6379
    to_port     = 6379
    protocol    = "tcp"
    cidr_blocks = [var.vpc_cidr]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "eco_postgres" {
  identifier              = "${var.project_name}-postgres"
  engine                  = "postgres"
  engine_version          = "16"
  instance_class          = "db.t3.micro"
  allocated_storage       = 20
  username                = var.db_username
  password                = var.db_password
  name                    = var.db_name
  publicly_accessible     = false
  db_subnet_group_name    = aws_db_subnet_group.eco_db_subnet.name
  vpc_security_group_ids  = [aws_security_group.eco_db_sg.id]
  skip_final_snapshot     = true
  apply_immediately       = true
}

resource "aws_elasticache_cluster" "eco_redis" {
  cluster_id           = "${var.project_name}-redis"
  engine               = "redis"
  node_type            = var.redis_node_type
  num_cache_nodes      = 1
  parameter_group_name = "default.redis7"
  port                 = 6379
  subnet_group_name    = aws_elasticache_subnet_group.eco_redis_subnet.id
  security_group_ids   = [aws_security_group.eco_db_sg.id]
}

resource "aws_elasticache_subnet_group" "eco_redis_subnet" {
  name       = "${var.project_name}-redis-subnets"
  subnet_ids = aws_subnet.eco_private[*].id
}
