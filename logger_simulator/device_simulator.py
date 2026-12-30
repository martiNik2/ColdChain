import argparse
import asyncio
import datetime
import os
import random
import httpx


def next_temperature() -> float:
	sample = random.gauss(5, 1.3)
	return round(max(-1.0, min(sample, 9)), 2)


async def send_reading(
	client: httpx.AsyncClient,
	base_url: str,
	api_key: str,
	temperature: float,
	reading_time: datetime.datetime,
	label: str,
) -> None:
	endpoint = f"{base_url.rstrip('/')}/readings"
	headers = {
		"Content-Type": "application/json",
	}
	payload = {
		"logger_id": api_key,
		"time": reading_time.isoformat(),  # matches TIMESTAMPTZ column `time`
		"temperature": temperature,        # matches REAL column `temperature`
	}

	try:
		res = await client.post(endpoint, headers=headers, json=payload)
		try:
			body = res.json()
		except ValueError:
			body = res.text
		print(
			f"[{label:<9}] time={reading_time.isoformat()} "
			f"temp={temperature:.2f} -> {res.status_code}: {body}"
		)
	except httpx.RequestError as exc:
		print(f"[{label:<9}] request failed: {exc}")


async def run_simulator(
	base_url: str,
	api_key: str,
	interval: float,
	count: int,
) -> None:

	async with httpx.AsyncClient(timeout=60.0) as client:
		while True:
			response = await client.get(f"{base_url.rstrip('/')}/loggers/{api_key}")
			if response.status_code==200:
				body = response.json()
				if body["active_on_shipment"] == True:
					break

			print('logger not yet active')
			await asyncio.sleep(60)

		print('The logger will begin posting readings')

	now = datetime.datetime.now(datetime.timezone.utc)
	current_temp = 4.5

	async with httpx.AsyncClient(timeout=60.0) as client:
		# 1. Normal reading
		await send_reading(client, base_url, api_key, current_temp, now, label="NORMAL")

		# 2. Duplicate reading (exact same timestamp -> ignored by backend)
		await send_reading(client, base_url, api_key, current_temp, now, label="DUPLICATE")

		# 3. Late reading (10 minutes earlier -> accepted and ordered correctly)
		late_time = now - datetime.timedelta(minutes=10)
		late_temp = next_temperature()
		await send_reading(client, base_url, api_key, late_temp, late_time, label="LATE")

		# 4. Continuous live readings (count == 0 means run until Ctrl+C)
		sent = 0
		while count == 0 or sent < count:
			await asyncio.sleep(interval)
			current_temp = next_temperature()
			await send_reading(
				client,
				base_url,
				api_key,
				current_temp,
				datetime.datetime.now(datetime.timezone.utc),
				label="LIVE",
			)
			sent += 1

		response = await client.post(
			f"{base_url.rstrip('/')}/loggers/confirm_arrival",
			json={"logger_id":api_key}
		)

		print(response.status_code)
		print('shipment has reached destination')


def main() -> None:
	parser = argparse.ArgumentParser(description="Simulate a logger posting readings.")
	parser.add_argument(
		"--url",
		default=os.getenv("API_BASE_URL", "http://fastapi:8000"),
		help="Backend base URL",
	)
	parser.add_argument(
		"--api-key",
		default=os.getenv("LOGGER_API_KEY"),
		help="Logger API key (or set LOGGER_API_KEY env var)",
	)
	parser.add_argument(
		"--interval",
		type=float,
		default=20.0,
		help="Seconds between live readings",
	)
	parser.add_argument(
		"--count",
		type=int,
		default=10,
		help="Number of live readings to send after the demo batch (0 = forever)",
	)
	args = parser.parse_args()

	if not args.api_key:
		parser.error("Provide a logger key with --api-key or the LOGGER_API_KEY env var.")

	try:
		asyncio.run(run_simulator(args.url, args.api_key, args.interval, args.count))
	except KeyboardInterrupt:
		print("\nSimulator stopped.")


if __name__ == "__main__":
	main()
	