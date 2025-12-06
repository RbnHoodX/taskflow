#!/bin/bash

# TaskFlow Test Runner
# Usage: ./run_tests.sh [task-id]

set -e

TASK_ID=${1:-""}

if [ -z "$TASK_ID" ]; then
  echo "Usage: ./run_tests.sh <task-id>"
  echo "Example: ./run_tests.sh task-01"
  exit 1
fi

TASK_DIR="tasks/${TASK_ID}"

if [ ! -d "$TASK_DIR" ]; then
  echo "Error: Task directory $TASK_DIR not found"
  exit 1
fi

TASK_TEST_FILE=$(find "$TASK_DIR" -name "task_tests.*" -type f | head -n 1)

if [ -z "$TASK_TEST_FILE" ]; then
  echo "Error: Test file not found in $TASK_DIR"
  exit 1
fi

echo "Running tests for task: $TASK_ID"
echo "Test file: $TASK_TEST_FILE"

# Determine test framework based on file extension
case "$TASK_TEST_FILE" in
  *.ts|*.js)
    # Jest for backend tests
    if [ -f "backend/jest.config.js" ]; then
      cd backend
      npm test -- "$TASK_TEST_FILE"
    # Vitest for frontend tests
    elif [ -f "frontend/vitest.config.ts" ]; then
      cd frontend
      npm test -- "$TASK_TEST_FILE"
    else
      echo "Error: Could not determine test framework"
      exit 1
    fi
    ;;
  *.py)
    # Python pytest
    python -m pytest "$TASK_TEST_FILE"
    ;;
  *)
    echo "Error: Unsupported test file type: $TASK_TEST_FILE"
    exit 1
    ;;
esac

echo "Tests completed successfully for task: $TASK_ID"

