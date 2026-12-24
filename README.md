# ColdChain

## Introduction

ColdChain is a web app designed to eliminate the complications and mistakes regarding vaccine shipments that are sensitive to temperature, by providing an easy-to-use interface for users and a way to handle logger readings carefully, preventing the use of ineffective vaccines and saving hours of time wasted on phone calls and logger calibrations.

## How to run the app locally:

**Note:** The following steps were executed on an ubuntu machine, and commands executed with bash

1. clone the repository `git clone git@github.com:martiNik2/ColdChain.git`

2. optional: if the main release is too old, switch to the dev branch:
```
cd ColdChain
git switch -c dev origin/dev
```
or `git switch dev` if you have the branch

3. setup the environment variables, by copying .env.example into .env and assigning values as needed

4. build the frontend files
```
cd frontend
npm run build
cd ..
```

5. build and run using docker compose:
```
docker compose build && docker compose up -d
```

6. access the app from your browser by entering `http://localhost` into your url

**Note:** sign in users can be found in keycloak-export/ColdChain-users-0.json