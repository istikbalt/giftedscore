import os
import shutil
import uuid
from fastapi import UploadFile
from app.config import settings

# Attempt to import boto3 for AWS S3
try:
    import boto3
    from botocore.exceptions import NoCredentialsError
    boto3_available = True
except ImportError:
    boto3_available = False

class StorageService:
    def __init__(self):
        self.use_s3 = settings.USE_S3 and boto3_available
        if self.use_s3:
            # S3 client initialization
            self.s3_client = boto3.client('s3')
            self.bucket_name = settings.S3_BUCKET_NAME
        else:
            # Local storage folder initialization
            self.upload_dir = settings.UPLOAD_DIR
            os.makedirs(self.upload_dir, exist_ok=True)
            print(f"[StorageService] Local storage active in directory: {os.path.abspath(self.upload_dir)}")

    def save_file(self, file: UploadFile, user_id: int) -> str:
        """
        Saves an uploaded file to S3 or Local directory.
        Returns the file URL or local file path.
        """
        file_extension = os.path.splitext(file.filename)[1]
        unique_filename = f"user_{user_id}/{uuid.uuid4()}{file_extension}"

        if self.use_s3:
            try:
                # Upload to S3
                self.s3_client.upload_fileobj(
                    file.file,
                    self.bucket_name,
                    unique_filename,
                    ExtraArgs={"ACL": "private"}  # Keep files private
                )
                # S3 file reference
                return f"s3://{self.bucket_name}/{unique_filename}"
            except Exception as e:
                print(f"[StorageService] S3 Upload Error: {e}. Falling back to local storage.")
                # Fallback to local on error
                return self._save_locally(file, unique_filename)
        else:
            return self._save_locally(file, unique_filename)

    def _save_locally(self, file: UploadFile, relative_path: str) -> str:
        """Helper to save file on the local filesystem."""
        full_path = os.path.join(self.upload_dir, relative_path)
        os.makedirs(os.path.dirname(full_path), exist_ok=True)
        
        # Write binary content
        with open(full_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        return full_path

    def get_download_url(self, file_reference: str) -> str:
        """
        Generates a secure download URL.
        - S3: Returns a presigned URL (valid for 1 hour).
        - Local: Returns the local file path or web URL route.
        """
        if file_reference.startswith("s3://") and self.use_s3:
            try:
                # Extract bucket and key
                parts = file_reference.replace("s3://", "").split("/", 1)
                bucket = parts[0]
                key = parts[1]
                
                # Generate Presigned URL
                url = self.s3_client.generate_presigned_url(
                    'get_object',
                    Params={'Bucket': bucket, 'Key': key},
                    ExpiresIn=3600 # 1 hour
                )
                return url
            except Exception as e:
                print(f"[StorageService] Error generating S3 presigned URL: {e}")
                return file_reference
        
        # Local paths return as is or can be mapped to endpoint URL
        return file_reference

storage_service = StorageService()
