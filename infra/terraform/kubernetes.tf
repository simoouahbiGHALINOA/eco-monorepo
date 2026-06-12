# Providers should be configured externally in terraform or via a providers.tf file.
# This file defines a production-ready EKS cluster topology.

resource "aws_eks_cluster" "eco_eks" {
  name     = var.cluster_name
  role_arn = aws_iam_role.eco_eks_role.arn

  vpc_config {
    subnet_ids = concat(aws_subnet.eco_public[*].id, aws_subnet.eco_private[*].id)
    endpoint_public_access = true
  }

  tags = {
    Name = var.cluster_name
  }
}

resource "aws_eks_node_group" "eco_node_group" {
  cluster_name    = aws_eks_cluster.eco_eks.name
  node_group_name = "${var.cluster_name}-nodes"
  node_role_arn   = aws_iam_role.eco_eks_node_role.arn
  subnet_ids      = aws_subnet.eco_private[*].id

  scaling_config {
    desired_size = 2
    max_size     = 4
    min_size     = 1
  }

  instance_types = ["t3.medium"]
}

resource "aws_iam_role" "eco_eks_role" {
  name = "${var.project_name}-eks-cluster-role"
  assume_role_policy = jsonencode({
    Version = "2012-10-17",
    Statement = [
      {
        Action = "sts:AssumeRole"
        Principal = {
          Service = "eks.amazonaws.com"
        }
        Effect = "Allow"
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "eco_eks_cluster_policy" {
  role       = aws_iam_role.eco_eks_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSClusterPolicy"
}

resource "aws_iam_role" "eco_eks_node_role" {
  name = "${var.project_name}-eks-node-role"
  assume_role_policy = jsonencode({
    Version = "2012-10-17",
    Statement = [
      {
        Action = "sts:AssumeRole"
        Principal = {
          Service = "ec2.amazonaws.com"
        }
        Effect = "Allow"
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "eco_eks_worker_policy" {
  role       = aws_iam_role.eco_eks_node_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSWorkerNodePolicy"
}

resource "aws_iam_role_policy_attachment" "eco_eks_cni_policy" {
  role       = aws_iam_role.eco_eks_node_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKS_CNI_Policy"
}

resource "aws_iam_role_policy_attachment" "eco_eks_ecr_read_only" {
  role       = aws_iam_role.eco_eks_node_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
}
