const path = require("path");
const hwp = require("html-webpack-plugin");

module.exports = {
  mode: "development",
  entry: "./src/index.js",
  output: {
    filename: "main.js",
    path: path.resolve(__dirname, "dist"),
    clean: true
  },
  plugins: [
    new hwp({
      template: "./src/template.html"
    })
  ],
  devtool: "eval-source-map",
  devServer: {
    watchFiles: ["./src/template.html"]
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader"]
      }
    ]
  },
}
