#!/bin/bash
# MongoDB Replica Set Initialization Script

# Wait for MongoDB to be ready
echo "Waiting for MongoDB to start..."
until mongosh --eval "db.adminCommand({ ping: 1 })" > /dev/null 2>&1; do
  sleep 2
done

echo "MongoDB is up. Checking if replica set is initialized..."
# Check if the replica set is already initialized
if ! mongosh --eval "rs.status()" > /dev/null 2>&1; then
  echo "Replica set not initialized. Running rs.initiate()..."
  mongosh --eval "rs.initiate()"
  echo "Replica set initialized successfully."
else
  echo "Replica set is already initialized. Skipping."
fi
