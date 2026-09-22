# Use an official Python runtime as a parent image
FROM python:3.13.7-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Install system dependencies
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
  gcc \
  python3-dev \
  libpq-dev \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

# Set the working directory to /app
WORKDIR /app

# Copy the requirements file into the container
COPY requirements.txt ./

COPY packages ./packages

COPY pyproject.toml poetry.lock* ./

# Install the dependencies
RUN pip install --upgrade pip 

RUN pip install poetry 

RUN poetry install --no-root


# Copy the project code into the container
COPY . .

# Start the server when the container launches
CMD ["poetry", "run", "app_dev"]
