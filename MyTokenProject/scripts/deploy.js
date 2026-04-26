import hre from "hardhat";
const { ethers } = hre;

async function main() {
    console.log("Starting MultiSigWallet deployment...");

    const [deployer, addr1, addr2, addr3] = await ethers.getSigners();
    const owners = [deployer.address, addr1.address, addr2.address];
    const numConfirmationsRequired = 2;

    const MultiSigWallet = await ethers.getContractFactory("MultiSigWallet");
    const wallet = await MultiSigWallet.deploy(owners, numConfirmationsRequired);

    await wallet.waitForDeployment();
    
    console.log(`MultiSigWallet deployed to: ${await wallet.getAddress()}`);
    console.log(`Owners: ${owners.join(", ")}`);
    console.log(`Confirmations Required: ${numConfirmationsRequired}`);
}

main().catch((error) => {
    console.error("Error during deployment:", error);
    process.exitCode = 1;
});
