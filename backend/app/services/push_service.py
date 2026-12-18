"""
GaviTasks Enterprise Web Push Notification Service
Handles VAPID key lifecycle, subscription dispatch, and delivery tracking.
"""

import base64
import json
import logging
from pathlib import Path
from typing import Any, Dict, Optional

from app.db.database import get_db_connection
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from pywebpush import WebPushException, webpush

logger = logging.getLogger("gavitasks.push")

VAPID_FILE = Path(__file__).resolve().parent.parent / "vapid_keys.json"
VAPID_PEM_FILE = Path(__file__).resolve().parent.parent / "vapid_private.pem"
VAPID_CLAIMS = {"sub": "mailto:devops@gavitechnologies.com"}


class PushNotificationService:
    def __init__(self):
        self._ensure_vapid_keys()

    def _ensure_vapid_keys(self):
        """Generates or loads existing persistent VAPID key pair."""
        if VAPID_FILE.exists() and VAPID_PEM_FILE.exists():
            try:
                with open(VAPID_FILE, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    self.public_key_b64 = data["public_key"]
                    self.private_key_pem = data["private_key"]
                    return
            except Exception as e:
                logger.warning(f"Failed to read existing VAPID keys, regenerating: {e}")

        # Generate fresh EC P-256 key pair
        private_key = ec.generate_private_key(ec.SECP256R1())
        public_key = private_key.public_key()

        raw_pub = public_key.public_bytes(
            encoding=serialization.Encoding.X962,
            format=serialization.PublicFormat.UncompressedPoint,
        )
        self.public_key_b64 = base64.urlsafe_b64encode(raw_pub).decode("utf-8").rstrip("=")

        self.private_key_pem = private_key.private_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PrivateFormat.PKCS8,
            encryption_algorithm=serialization.NoEncryption(),
        ).decode("utf-8")

        # Persist securely on backend only
        with open(VAPID_FILE, "w", encoding="utf-8") as f:
            json.dump(
                {"public_key": self.public_key_b64, "private_key": self.private_key_pem},
                f,
                indent=2,
            )

        with open(VAPID_PEM_FILE, "w", encoding="utf-8") as f:
            f.write(self.private_key_pem)

    def get_public_key(self) -> str:
        """Returns the public VAPID key for frontend Service Worker subscription."""
        return self.public_key_b64

    def send_push(self, subscription_info: Dict[str, Any], payload: Dict[str, Any]) -> bool:
        """
        Dispatches Web Push notification to a browser subscription.
        Returns True if successful, False if failed/expired.
        """
        try:
            webpush(
                subscription_info=subscription_info,
                data=json.dumps(payload),
                vapid_private_key=str(VAPID_PEM_FILE),
                vapid_claims=VAPID_CLAIMS,
            )
            return True
        except WebPushException as ex:
            logger.error(f"WebPushException: {ex}")
            # If endpoint is 410 Gone or 404 Not Found, subscription is obsolete
            response = getattr(ex, "response", None)
            if response is not None and response.status_code in (404, 410):
                self._remove_obsolete_subscription(subscription_info.get("endpoint"))
            return False
        except Exception as e:
            logger.error(f"Unexpected push delivery error: {e}")
            return False

    def _remove_obsolete_subscription(self, endpoint: Optional[str]):
        if not endpoint:
            return
        conn = get_db_connection()
        conn.execute("DELETE FROM push_subscriptions WHERE endpoint = ?", (endpoint,))
        conn.commit()
        conn.close()


push_service = PushNotificationService()
