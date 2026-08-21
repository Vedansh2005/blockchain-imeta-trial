const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("--------------------------------------------------");
  console.log("🚀 Deploying ApexVedansh (APXVD) Token");
  console.log("👤 Deployer Address:", deployer.address);
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Deployer Gas Balance:", hre.ethers.formatEther(balance), "native coins");
  console.log("--------------------------------------------------");

  const ApexVedansh = await hre.ethers.getContractFactory("ApexVedansh");
  const token = await ApexVedansh.deploy();
  await token.waitForDeployment();

  const tokenAddress = await token.getAddress();
  const name = await token.name();
  const symbol = await token.symbol();
  const totalSupply = await token.totalSupply();
  const decimals = await token.decimals();

  console.log("✅ Token successfully deployed!");
  console.log("📍 Contract Address :", tokenAddress);
  console.log("🏷️  Token Name       :", name);
  console.log("🔤 Symbol           :", symbol);
  console.log("🔢 Decimals         :", decimals);
  console.log("💎 Total Supply     :", hre.ethers.formatEther(totalSupply), symbol);
  console.log("--------------------------------------------------");
  console.log("📋 Next Step: Copy the Contract Address above to add the token to MetaMask.");
  console.log("--------------------------------------------------");
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});
