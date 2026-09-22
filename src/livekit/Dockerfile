# Use an official Python runtime as a parent image
FROM python:3.11-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set the working directory to /app
WORKDIR /app

# Copy the requirements file into the container
COPY requirements.txt ./

# Install the dependencies
RUN pip install --upgrade pip \
  && pip install --no-cache-dir -r requirements.txt

# Copy the project code into the container
COPY . .

RUN python -m src.main download-files

# Start the server when the container launches
ENTRYPOINT ["python", "-m", "src.main"]