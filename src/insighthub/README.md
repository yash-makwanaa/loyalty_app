In the Visual Studio code search bar

Type editor.defaultFormatter and set the value to esbenp.prettier-vscode

Type editor.formatOnSave and set the value to true.

Type prettier.requireConfig and set the value to true. This will tell VS Code to look for a .prettierrc file in your project directory and use it to format your code.

Move env to .env

## 📌 Setup

### **1. Navigate to the Project Directory**

- Run the following command to move to the correct directory:

```sh
cd src/taskhub
```

- Run the following command to install the required packages:

```sh
npm i
npm install grpc-tools@1.12.4
```

### **2. Modify or Add .proto Files**

- If needed, update existing .proto files or add new ones in the src/grpc/proto directory.

### **3. Generate TypeScript gRPC Code**

- Run the following command to generate TypeScript gRPC code:

```sh
npx grpc_tools_node_protoc -I ./src/grpc/proto  --ts_out=./src/grpc/build  src/grpc/proto/*.proto
```

### **4. Locate Generated Files**

- The generated build files will be available in the src/grpc/build folder.
- These files can be used to implement the gRPC service.
