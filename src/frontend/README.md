# INSTALLABLES

- [Install VSCODE](https://code.visualstudio.com/download/)

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

# SHA certificate fingerprints configurations for apk

To create build from android studio add SHA certificate fingerprints in project settings from firebase console

## To get SHA certificate fingerprints from android studio follow below steps:

    1. Open project in android studio after creating a build in angular
    2. Click on gradle icon in right side panel (https://i.imgur.com/xlUK8Iq.png)
    3. Click on Execute gradle task icon (https://i.imgur.com/v1GJpsu.png)
    4. Type signingreport in the input field and press enter (https://i.imgur.com/v1GJpsu.png)
    5. SHA certificate fingerprints will be generated and displayed on below panel.
    6. save both the SHA certificate fingerprints in firebase console project settings (https://i.imgur.com/zUJ76CP.png)

# Folder Structure

- Core/ - Anything we would load only once in an application like header component, footer component, auth service etc or anything with global effect like auth guard, http interceptors to handle global error responses.
  - Services/
    - auth.service.ts
  - Gaurds/
  - Interceptors/
    - http.interceptor.ts
  - core.module.ts
- Shared/ - Anything that will be used across your application
  - Components/
    - Page/
    - Sub-page/
    - Element/
  - Pipes/
  - Directives/
  - Services/
  - shared.module.ts
- Views/ - Each folder within this folder is a feature module.
  - Feature Module 1/
    - Components/
      - Page/
      - Sub-Page/
      - Element/
    - Services/
    - Pipes/
    - Directives/
    - feature1.module.ts
  - Feature Module 2/
    - feature2.module.ts



# To create a new environment 

## Setting up angular
- Create a new environment.ts file .eg. for production create environment.production.ts. 
- Update the parameters as needed. For firebaseConfig parameters see the below section.
- In angular.json add a new configuration as needed in the "configurations" section. 
- Update capacitor.config.ts file to add a configuration for the relevant environment.

## Setting up Firebase Console
- Create iOS, Android, and Web apps in Firebase console
- Go to Project Settings -> General tab. 
- Select the Android app from "Your Apps" section.
- Open Android Studio -> terminal and fire teh command ' ./gradlew signingReport'. It will generate a SHA1.
- Copy the SHA1 and paste it the firebase console under "SHA certificate fingerprints" by clicking "Add fingerprint".
- Select the iOS app from "Your Apps" section.
- Enter the Team ID and App Store Id of the app. This can be copied from https://appstoreconnect.apple.com/ and https://developer.apple.com respectively.
- Select the Web app from "Your Apps" section.
- Copy the "firebaseConfig" parameters and copy it to the relevant environment.ts file. e.g. you can copy production parameters to environment.production.ts
- Open Authentication -> Sign In Provider in Firebase console.
- Add & Enable Phone as a login provider.
- Add & Enable Google as a provider to include CLIENT_ID & REVERSE_CLIENT_ID in the google-service files. This will also add a Web Client in Google Cloud Console.
- Secondly, go to Settings for Authentication. Select Authorized Domains and add https://app.casho.co or the production app hosting url. This is to allow login via phone from the app. 
- Download the google-service.json file from Project Settings -> General -> Your apps -> Android and keep it aside.
- Lastly, download the GoogleService-Info.plist file from Project Settings -> General -> Your apps -> iOS and keep it aside.

## JSON key for backend 
- In order to subscribe to push notifications the server needs a json key on the backend. 
- To generate the key visit https://console.cloud.google.com/iam-admin/serviceaccounts for your project
- Open the details for firebase service account and select the "KEYS" tab
- Click "ADD KEY" dropdown and select "Create new key"
- Keep the "JSON" selected and click "CREATE"
- The downloaded json file is the one needed for subscribing to Push Notifications.

## For Android
- Under the "src" folder create a new folder with environment name and copy the google-service.json file downloaded earlier. 
- Add a new flavor for the environment in build.gradle for the app.
- Open google cloud console and navigate to the Credentials tab for your project. 
- Copy the client id for the Web client and keep it aside. 
- Open the app level build.gradle file. 
- Update the server_client_id for the specific flavour. The value of server_client_id will be the web client id copied in the earlier steps.


## For iOS
- Create a group under App -> App 
- Copy the Info.plist file into it's environment folder
- Copy the GoogleService-Info.plist file downloaded earlier.
- Select "App" -> General. Under the targets right click a target and select "Duplicate"
- Go to "Build Settings". Under Packaging -> Info.plist File update the path for Info.plist in the Build Settings i.e. App/environment folder name/Info.plist
- Add the REVERSE_CLIENT_ID to URL Schemes 
- Open Podfile and duplicate the target 'App' and rename it to your environment. This is neede to generate Pods when doing pods are installed.

- To create staging capacitor config settings
NODE_ENV=production npx cap sync

- To sync production capacitor config settings
NODE_ENV=production npx cap sync
