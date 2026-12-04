from app.poller import run_forever


def main() -> None:
    db: dict = {}
    run_forever(lambda: [], db)


if __name__ == '__main__':
    main()
