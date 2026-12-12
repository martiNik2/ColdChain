import datetime


def check_calibration_date(calibration_date:datetime.date | None):
	if calibration_date is None:
		return calibration_date

	day_count = datetime.datetime.now().date() - calibration_date
	if day_count.days > 365:
		raise ValueError('calibration date must be within a year')

	return calibration_date