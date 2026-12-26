"""Import the four public, sorted Drive galleries as web-ready local images."""

from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen

from PIL import Image, ImageOps


COLLECTIONS = {
    "speakers": [
        "1pRaBEOH5n13vIPD0NjySJMAmjkXGFNgY", "1ZT8efXzCnvuZ917bZ6UfGiqSrs0hbssL",
        "1Njd6iK42aYCZoJcplZKMq11tOCKLD-Fg", "10IwufrOMh4RBQ_1It966_GyZkTNttIZg",
        "1vyRW0TjbbUsDVvgb0wxXROH2hFtXNHzr", "1Eth6lyTnPX5aYzHutgJA5AoVLB9FYpI9",
        "1XAATkXrLWmu6holnDzN_ehNPuL8RBCBB", "1tQhG4jIJdcnRMqvtJ6w2F_O10K70DmcR",
        "1NofbRka9XGsdDcVOJ0mGpGoNK5ldAkYe", "1k0xlhAxQJ3bzZcCKPzGeailTkME1yjUv",
        "1mGZNwt_h3bLYv-5_A474RdyyjLj1vkGM", "1Uz7rkHAy6ctbztjC07DH2XMIWFNXY_L6",
        "1yGVqsVEg5UHag1Up-gPkUweJ0M_9OtHj", "1JjeBvJBWiq2zgRgZo7p4LxehYIulXHh9",
        "1nV_8nnnYYaWfSYULiULu8uZwRSz14bm5",
    ],
    "faculty": [
        "1iiK3oaP1ocKKDSMzijeBe7XQ9WSkn4rM", "1PjvfxsjwFICRQlNPY8jxv-MkHYYqwSPQ",
        "1DTAmeWp4ZspNKb0rdGsMcuOd_pkhcuxW", "1-kkaJ5lERo3D6JF1RJ4FGrfFLAkEqbta",
        "1fFuhjr9vDmt2lNMO8DjvK0dj_eE-VXbG", "14zTKPIy3KAzGS2pNcgX0FyuCoK6RiFcX",
        "16Y4Z3RDcxsgdAMXKjbVjC6_MkcZfPKc3", "1gQ4NQrpnqkA4xESa9--ELVLOQhjJWVw9",
        "19nUnY24pgUQfgbM9Prg6F0Kn6ZrdP64S", "1VQ9l4YnJj0DogXxPuIZ8GoigNG2Lucg3",
        "1GSrhvKKpKCrwlfjoGpzhrHFqM17mK2rZ", "1nojfcaW_SE4_TuALCDq_DSjTBAFzC-CD",
        "1F5_0eyf6bFeTfAK600D4dmKld5x1FMJ5", "1dZQ3cq5k5M2dyztIHo1S2pa6g0jMJxbu",
        "1MWNhldqajoQHLdcYtWy09jp0BvEqIgWP",
    ],
    "volunteers": [
        "1KKhXs-pSAFBb_C_OER38tnTitx5ImCOj", "1WMnn4_ccZwy-03tbM3ZUyf9qSMBo82Fm",
        "1wjnGT_jnI06DWTtIIwZU6TP5-2PPnxhR", "1iMUpyaiq3ddJRi7OcGY6Z22qclGC7T62",
        "1Lh97YxuiryouNQ1_97oVUJs8f3Vb48XX", "1pwlI6Siv6LE-LxQWR3m_1dLfq8nrCAxh",
        "16Ctmo7YP85jIOM5xuj_aZYHUTLDLumHK", "1D89t-d-hV9Vc5Mg0R2nJ5EKEW1DgoBR4",
        "1SyJ4UZvpIbeA_CKDhFW4n7Xf55QVx6bI", "1E6GitN_ZmgcV0vUihcuBUrcjMBrCPKRh",
        "1U_1iRljraUlQmAQoeqyBUhiGkbneRZ54", "111sZecF-pNifpHf8cRQchO6UArzV54v2",
        "1EslwWAUhVRRPM_QOtcNISs_n9lM5F27Y", "15D0X83WTZ-GpNzIWgrVfvWtAiBySTQN8",
        "1x__97ajQ1DZX-P9GJ3mVUPhv8XS5iZcw",
    ],
    "networking-dinner": [
        "16383_UTbtWUwEAYoAft2oxX-i1xK2T23", "1jaST0pTdijwzssfFCfEhMCzUvrAWPnsD",
        "1nGMR24ciby_tRyP8JpYhnFaxAO5CLnFp", "1JwwbTd2TopcwOKPOwPcvjlQ3gb36hSgH",
        "1jHZkfXcu-17ZM7qR6okhzSXqwywFSR2Q", "1F3tLbPOrO48X9gCWNQ0_EMOeCzoVR2Hj",
        "1Sl5mU1YCg118exBJ6rziVOs9-T08nM_z", "1dJYAJDMIIoc1XPQHSij7ZoQYFy9phZ-y",
        "1pNRP9QpXHT3_NffHBUSMpHeY6SPp0Vv7", "10z1fhXY4XJ7Z1zOEKzKcRnJ5SbLIu4D2",
        "1uIfyrYrD5wqKagJfD2Ip0uv3x0v98d5o", "1T5_diZv1sCM4si5_7meYgQcQ4DMh_yc3",
        "1d57UGPdUHtDdYw9eCv5ZH1AVSbhpJvHy", "1RRXyD6jA2aEgpoiT0S91EvHL_mIXI6uF",
        "1P2Q3DR8dsT-DGBIl5PP6Of6lOnywHnR3",
    ],
}

ROOT = Path(__file__).resolve().parents[1] / "public" / "Gallery" / "sorted"


def import_photo(collection: str, index: int, file_id: str) -> str:
    target = ROOT / collection / f"{index:02d}.webp"
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists():
        return str(target)
    url = f"https://drive.google.com/thumbnail?id={file_id}&sz=w1600"
    with urlopen(url, timeout=60) as response:
        if not response.headers.get("Content-Type", "").startswith("image/"):
            raise ValueError(f"Drive did not return an image for {file_id}")
        raw = response.read()
    with Image.open(BytesIO(raw)) as source:
        image = ImageOps.exif_transpose(source).convert("RGB")
        image.save(target, "WEBP", quality=83, method=6)
    return str(target)


if __name__ == "__main__":
    futures = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        for collection, ids in COLLECTIONS.items():
            for index, file_id in enumerate(ids):
                futures.append(pool.submit(import_photo, collection, index, file_id))
        for future in as_completed(futures):
            print(future.result(), flush=True)
