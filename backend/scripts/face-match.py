
import base64
import json
import os
import sys
import traceback

import cv2
import numpy as np


def emit(payload):
    # stdout is reserved for the final JSON response.
    print(json.dumps(payload, separators=(",", ":")), flush=True)


try:
    # The SDK uses relative paths for its pretrained model files.
    # The Node process must start this worker with the SDK directory as cwd.
    sys.path.insert(0, os.getcwd())

    from run import GetImageInfo, get_similarity

    request = json.load(sys.stdin)

    selfie_bytes = base64.b64decode(request["selfie"], validate=True)
    reference_bytes = base64.b64decode(request["reference"], validate=True)

    if not selfie_bytes or not reference_bytes:
        raise ValueError("One or both images are empty.")

    # Decode uploaded image bytes into OpenCV BGR arrays.
    selfie_image = cv2.imdecode(
        np.frombuffer(selfie_bytes, dtype=np.uint8),
        cv2.IMREAD_COLOR,
    )

    reference_image = cv2.imdecode(
        np.frombuffer(reference_bytes, dtype=np.uint8),
        cv2.IMREAD_COLOR,
    )

    if selfie_image is None:
        raise ValueError("The captured selfie is not a valid image.")

    if reference_image is None:
        raise ValueError("The government NID photograph is not a valid image.")

    # The SDK returns:
    # count, bboxes, scores, landmarks, aligned_images, features
    selfie_count, _, _, _, _, selfie_features = GetImageInfo(
        selfie_image,
        2,
    )

    reference_count, _, _, _, _, reference_features = GetImageInfo(
        reference_image,
        2,
    )

    if selfie_count == 0 or not selfie_features:
        emit({
            "ok": False,
            "reason": "No face was detected in the captured selfie.",
        })
        sys.exit(0)

    if reference_count == 0 or not reference_features:
        emit({
            "ok": False,
            "reason": "No face was detected in the government NID photograph.",
        })
        sys.exit(0)

    if selfie_count != 1:
        emit({
            "ok": False,
            "reason": "The selfie must contain exactly one face.",
        })
        sys.exit(0)

    if reference_count != 1:
        emit({
            "ok": False,
            "reason": "The government NID photograph must contain exactly one face.",
        })
        sys.exit(0)

    similarity = float(
        get_similarity(
            selfie_features[0],
            reference_features[0],
        )
    )

    if not np.isfinite(similarity) or not 0 <= similarity <= 100:
        raise ValueError("The SDK returned an invalid similarity score.")

    emit({
        "ok": True,
        "similarity": similarity,
    })

except Exception:
    traceback.print_exc(file=sys.stderr)

    emit({
        "ok": False,
        "reason": "Face recognition could not process the images.",
    })

    sys.exit(2)
