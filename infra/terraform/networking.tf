resource "aws_vpc" "eco_vpc" {
  cidr_block = var.vpc_cidr
  tags = {
    Name        = "${var.project_name}-vpc"
    Environment = "production"
  }
}

resource "aws_internet_gateway" "eco_igw" {
  vpc_id = aws_vpc.eco_vpc.id
  tags = {
    Name = "${var.project_name}-igw"
  }
}

resource "aws_subnet" "eco_public" {
  count                   = length(var.public_subnet_cidrs)
  vpc_id                  = aws_vpc.eco_vpc.id
  cidr_block              = var.public_subnet_cidrs[count.index]
  map_public_ip_on_launch = true
  tags = {
    Name = "${var.project_name}-public-${count.index}"
  }
}

resource "aws_subnet" "eco_private" {
  count  = length(var.private_subnet_cidrs)
  vpc_id = aws_vpc.eco_vpc.id
  cidr_block = var.private_subnet_cidrs[count.index]
  tags = {
    Name = "${var.project_name}-private-${count.index}"
  }
}

resource "aws_route_table" "eco_public" {
  vpc_id = aws_vpc.eco_vpc.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.eco_igw.id
  }
  tags = {
    Name = "${var.project_name}-public-rt"
  }
}

resource "aws_route_table_association" "eco_public" {
  count          = length(aws_subnet.eco_public)
  subnet_id      = aws_subnet.eco_public[count.index].id
  route_table_id = aws_route_table.eco_public.id
}
