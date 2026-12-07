#!/usr/bin/env python3
"""Upload a rendered Chrono IA episode to YouTube (manual approval gate).

Dry run by default: prints what would be uploaded and exits. Pass --confirm
to actually call the API. Never wire this into a cron/render step — a human
must pass --confirm each time.

Usage:
    python3 tools/youtube_upload.py apprendre-claude-m3
    python3 tools/youtube_upload.py apprendre-claude-m3 --confirm
    python3 tools/youtube_upload.py out/apprendre-claude-m3.mp4 --confirm --privacy unlisted

Metadata comes from src/videos/<episode>/publish.json:
    {
      "title": "...",
      "description": "...",
      "tags": ["chrono ia", "claude"],
      "categoryId": "27"
    }
("tags" and "categoryId" are optional; categoryId defaults to 27, Education.)

Credentials: ~/.config/chrono-ia/client_secret.json (OAuth client, from
Google Cloud Console) and ~/.config/chrono-ia/token.json (user token; created
on first run via a browser consent screen, refreshed automatically after).
"""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]
DEFAULT_CATEGORY_ID = "27"  # Education


def resolve_video(arg: str) -> tuple[str, Path]:
    p = Path(arg)
    if p.suffix == ".mp4":
        video_path = p if p.is_absolute() else ROOT / p
        return video_path.stem, video_path
    return arg, ROOT / "out" / f"{arg}.mp4"


def load_metadata(episode: str) -> dict:
    meta_path = ROOT / "src" / "videos" / episode / "publish.json"
    if not meta_path.exists():
        sys.exit(
            f"Pas de métadonnées : {meta_path} n'existe pas.\n"
            "Crée-le avec au minimum :\n"
            '  {"title": "...", "description": "...", "tags": ["..."]}'
        )
    data = json.loads(meta_path.read_text(encoding="utf-8"))
    assert "title" in data and "description" in data, (
        f"{meta_path} doit contenir au moins 'title' et 'description'"
    )
    return data


def get_credentials(credentials_dir: Path):
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow

    client_secret_path = credentials_dir / "client_secret.json"
    token_path = credentials_dir / "token.json"

    creds = None
    if token_path.exists():
        creds = Credentials.from_authorized_user_file(str(token_path), SCOPES)

    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
        token_path.write_text(creds.to_json(), encoding="utf-8")
    elif not creds or not creds.valid:
        if not client_secret_path.exists():
            sys.exit(f"Manquant : {client_secret_path}")
        flow = InstalledAppFlow.from_client_secrets_file(str(client_secret_path), SCOPES)
        creds = flow.run_local_server(port=0)
        token_path.write_text(creds.to_json(), encoding="utf-8")

    return creds


def upload(video_path: Path, meta: dict, privacy: str, credentials_dir: Path) -> str:
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload

    creds = get_credentials(credentials_dir)
    youtube = build("youtube", "v3", credentials=creds)

    body = {
        "snippet": {
            "title": meta["title"],
            "description": meta["description"],
            "tags": meta.get("tags", []),
            "categoryId": meta.get("categoryId", DEFAULT_CATEGORY_ID),
        },
        "status": {
            "privacyStatus": privacy,
            "selfDeclaredMadeForKids": False,
        },
    }
    media = MediaFileUpload(str(video_path), mimetype="video/mp4", chunksize=-1, resumable=True)
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)

    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            print(f"  ... {int(status.progress() * 100)}%")
    return response["id"]


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("episode", help="Nom d'épisode (src/videos/<nom>) ou chemin vers un .mp4 rendu")
    parser.add_argument("--privacy", choices=["private", "unlisted", "public"], default="private")
    parser.add_argument("--confirm", action="store_true", help="Upload réel. Sans ce flag : dry run uniquement.")
    parser.add_argument("--credentials-dir", default=str(Path.home() / ".config" / "chrono-ia"))
    args = parser.parse_args()

    episode, video_path = resolve_video(args.episode)
    if not video_path.exists():
        sys.exit(f"Fichier introuvable : {video_path}")

    meta = load_metadata(episode)
    size_mb = video_path.stat().st_size / (1024 * 1024)

    print(f"Titre :    {meta['title']}")
    print(f"Fichier :  {video_path} ({size_mb:.1f} Mo)")
    print(f"Privacy :  {args.privacy}")
    print(f"Tags :     {', '.join(meta.get('tags', [])) or '(aucun)'}")

    if not args.confirm:
        print("\nDRY RUN — aucun upload effectué (ajoute --confirm pour uploader réellement)")
        return

    video_id = upload(video_path, meta, args.privacy, Path(args.credentials_dir))
    print(f"\nEn ligne (privacy={args.privacy}) : https://youtu.be/{video_id}")


if __name__ == "__main__":
    main()
