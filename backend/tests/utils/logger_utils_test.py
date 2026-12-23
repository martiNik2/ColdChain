from utils.logger_utils import check_calibration_date
import datetime
import pytest

def test_check_calibration_date():
	assert check_calibration_date(None) == None

	now = datetime.datetime.now().date()
	assert check_calibration_date(now) == now

	past = datetime.datetime(2000,11,20).date()
	with pytest.raises(ValueError):
		check_calibration_date(past)