"""AWS S3 client wrapper for multipart uploads and presigned URLs.

Provides a thin abstraction over boto3's S3 client with methods for:
- Initiating and completing multipart uploads
- Generating presigned URLs for parts and downloads
- Deleting objects
"""

from typing import Any, Optional

import boto3
from botocore.config import Config as BotoConfig

from ...core.config import settings


class S3Client:
    """Wrapper around boto3 S3 client."""

    def __init__(self) -> None:
        """Initialise the boto3 S3 client using application settings."""
        self._client = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION,
            endpoint_url=f"https://s3.{settings.AWS_REGION}.amazonaws.com",
            config=BotoConfig(signature_version="s3v4"),
        )
        self._bucket = settings.S3_BUCKET_NAME

    # ── Multipart upload ─────────────────────────────────────────

    def initiate_multipart_upload(
        self,
        key: str,
        content_type: str = "video/mp4",
    ) -> str:
        """Start a multipart upload and return the upload ID.

        Args:
            key: The S3 object key.
            content_type: MIME type of the file being uploaded.

        Returns:
            The ``UploadId`` string from S3.
        """
        response = self._client.create_multipart_upload(
            Bucket=self._bucket,
            Key=key,
            ContentType=content_type,
        )
        return response["UploadId"]

    def generate_part_presigned_url(
        self,
        key: str,
        upload_id: str,
        part_number: int,
        expires_in: int = 3600,
    ) -> str:
        """Generate a presigned URL for uploading a single part.

        Args:
            key: The S3 object key.
            upload_id: The multipart upload ID.
            part_number: The 1-based part number.
            expires_in: URL validity in seconds (default 1 hour).

        Returns:
            Presigned URL string.
        """
        return self._client.generate_presigned_url(
            ClientMethod="upload_part",
            Params={
                "Bucket": self._bucket,
                "Key": key,
                "UploadId": upload_id,
                "PartNumber": part_number,
            },
            ExpiresIn=expires_in,
        )

    def complete_multipart_upload(
        self,
        key: str,
        upload_id: str,
        parts: list[dict[str, Any]],
    ) -> dict[str, Any]:
        """Complete a multipart upload.

        Args:
            key: The S3 object key.
            upload_id: The multipart upload ID.
            parts: List of ``{"ETag": "...", "PartNumber": N}`` dicts.

        Returns:
            S3 completion response.
        """
        return self._client.complete_multipart_upload(
            Bucket=self._bucket,
            Key=key,
            UploadId=upload_id,
            MultipartUpload={"Parts": parts},
        )

    def abort_multipart_upload(self, key: str, upload_id: str) -> None:
        """Abort an in-progress multipart upload.

        Args:
            key: The S3 object key.
            upload_id: The multipart upload ID.
        """
        self._client.abort_multipart_upload(
            Bucket=self._bucket,
            Key=key,
            UploadId=upload_id,
        )

    # ── Presigned downloads ──────────────────────────────────────

    def generate_download_url(
        self,
        key: str,
        expires_in: int = 3600,
        filename: Optional[str] = None,
    ) -> str:
        """Generate a presigned download URL.

        Args:
            key: The S3 object key.
            expires_in: URL validity in seconds (default 1 hour).
            filename: Optional filename for the Content-Disposition header.

        Returns:
            Presigned URL string.
        """
        params: dict[str, Any] = {
            "Bucket": self._bucket,
            "Key": key,
        }
        if filename:
            params["ResponseContentDisposition"] = (
                f'attachment; filename="{filename}"'
            )
        return self._client.generate_presigned_url(
            ClientMethod="get_object",
            Params=params,
            ExpiresIn=expires_in,
        )

    # ── Object management ────────────────────────────────────────

    def delete_object(self, key: str) -> None:
        """Delete an object from S3.

        Args:
            key: The S3 object key to delete.
        """
        self._client.delete_object(
            Bucket=self._bucket,
            Key=key,
        )

    def delete_objects(self, keys: list[str]) -> None:
        """Delete multiple objects from S3 in a single request.

        Args:
            keys: List of S3 object keys to delete.
        """
        if not keys:
            return
        objects = [{"Key": k} for k in keys]
        self._client.delete_objects(
            Bucket=self._bucket,
            Delete={"Objects": objects, "Quiet": True},
        )


# ── Singleton accessor ──────────────────────────────────────────
_s3_client: Optional[S3Client] = None


def get_s3_client() -> S3Client:
    """Return a singleton S3Client instance.

    Returns:
        The shared ``S3Client`` instance.
    """
    global _s3_client
    if _s3_client is None:
        _s3_client = S3Client()
    return _s3_client
