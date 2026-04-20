import hre from "hardhat";
const { ethers, upgrades } = hre;

async function main() {
  const signers = await ethers.getSigners();
  const deployer = signers[0];

  const addr1 = signers[1] || ethers.Wallet.createRandom();
  console.log("Account:", deployer.address);
  console.log("Recipient:", addr1.address);
  console.log("-----------------------------------------");

  console.log("Deploying MyTokenV1...");
  const MyTokenV1 = await ethers.getContractFactory("MyTokenV1");
  const initialSupply = ethers.parseEther("1000000");

  const proxy = await upgrades.deployProxy(MyTokenV1, [initialSupply], { kind: 'uups' });
  await proxy.waitForDeployment();
  const proxyAddress = await proxy.getAddress();

  console.log("Proxy deployed to:", proxyAddress);

  console.log("-----------------------------------------");
  console.log("Interacting with V1...");
  const initialBalance = await proxy.balanceOf(deployer.address);
  console.log(`Initial Owner Balance (V1): ${ethers.formatEther(initialBalance)} MTK`);

  console.log(`Minting 50,000 MTK to owner...`);
  await proxy.mint(deployer.address, ethers.parseEther("50000"));

  const midBalance = await proxy.balanceOf(deployer.address);
  console.log(`Post-Mint Owner Balance: ${ethers.formatEther(midBalance)} MTK`);

  console.log(`Transferring 10,000 MTK from owner to addr1...`);
  await proxy.transfer(addr1.address, ethers.parseEther("10000"));

  const finalOwnerBalanceV1 = await proxy.balanceOf(deployer.address);
  const addr1BalanceV1 = await proxy.balanceOf(addr1.address);

  console.log(`Final Owner Balance (V1): ${ethers.formatEther(finalOwnerBalanceV1)} MTK`);
  console.log(`Addr1 Balance (V1): ${ethers.formatEther(addr1BalanceV1)} MTK`);

  try {
    await proxy.version();
  } catch (error) {
    console.log("Attempted to call version() on V1: Execution reverted (function doesn't exist).");
  }

  console.log("-----------------------------------------");
  console.log("Upgrading to MyTokenV2...");
  const MyTokenV2 = await ethers.getContractFactory("MyTokenV2");
  const upgraded = await upgrades.upgradeProxy(proxyAddress, MyTokenV2);
  await upgraded.waitForDeployment();

  console.log("Successfully upgraded to MyTokenV2!");

  console.log("-----------------------------------------");
  console.log("Validating state on V2...");

  const ownerBalanceV2 = await upgraded.balanceOf(deployer.address);
  const addr1BalanceV2 = await upgraded.balanceOf(addr1.address);

  console.log(`Owner Balance (V2): ${ethers.formatEther(ownerBalanceV2)} MTK`);
  console.log(`Addr1 Balance (V2): ${ethers.formatEther(addr1BalanceV2)} MTK`);

  if (ownerBalanceV2 === finalOwnerBalanceV1 && addr1BalanceV2 === addr1BalanceV1) {
    console.log("SUCCESS: Token balances remain unchanged after the upgrade!");
  }

  const version = await upgraded.version();
  console.log(`Output of version() function: ${version}`);
  console.log("-----------------------------------------");
  console.log("All tasks completed successfully.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
