# PMP 17: Implementation and deployment plan, Author:Anas

## Environment

the app's environment is supposed to run on an ubuntu machine using docker containers to manage different services, each being isolated and only communicate if meant to be by the docker compose file,
with env variables set up for the machine in a secret file, and each container is built using the env variables it needs.

## Deployment pipeline

Due to running low on time, the deadline being close, and the vm promised not being available we have opted to not write a deployment pipeline file yet, so the deployment will mostly be manual.

## Data migration and seeding

The data migration plan has not yet be commenced due to the lack of time as we are trying to finish the mvp, though a seeding script has been written so the app does run with initial data to test and preview.

## Go-live checklist

the checklist should contain the following items as a start:

- unit tests, integration tests, and end-to-end tests pass with decent coverage

- the features are tested by the team and have been reviewed to be releasable

- database backup plan is ready and deployment environment is ready

## Rollback plan

The rollback plan consists of identifying there being a problem, reverting the main release to the last functional release, and running tests and verifications on the rolled-back version to identify issues

## Pilot plan

The app will be deployed to a vm for public use, the intended users are registered into the keycloak system, the sites are configured, and real loggers are uploaded onto the system