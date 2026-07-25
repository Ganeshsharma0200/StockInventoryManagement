from selenium import webdriver
from selenium.webdriver.common.by import By
import time

# Chrome driver setup
driver = webdriver.Chrome()

# Open Udio song
url = "https://www.udio.com/songs/f7c4vf2TTaM7yQPd8VToUm"
driver.get(url)

time.sleep(10)  # wait for page load (login required)

# Try to click download button (if exists)
try:
    download_btn = driver.find_element(By.XPATH, "//button[contains(., 'Download')]")
    download_btn.click()
    print("Download button clicked")
except:
    print("Download not available / login required")

time.sleep(10)
driver.quit()