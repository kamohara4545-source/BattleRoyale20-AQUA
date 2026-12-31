
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));
app.use("/vendor/three", express.static("node_modules/three/build"));

app.listen(PORT, "0.0.0.0", () => {
    console.log(`ゲーム起動: ポート ${PORT}`);
});
