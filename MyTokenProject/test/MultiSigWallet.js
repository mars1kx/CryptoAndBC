import { expect } from "chai";
import hre from "hardhat";
const { ethers } = hre;

describe("MultiSigWallet", function () {
    let MultiSigWallet;
    let wallet;
    let owners;
    let owner1, owner2, owner3, nonOwner;
    const NUM_CONFIRMATIONS_REQUIRED = 2;

    beforeEach(async function () {
        [owner1, owner2, owner3, nonOwner] = await ethers.getSigners();
        owners = [owner1.address, owner2.address, owner3.address];

        MultiSigWallet = await ethers.getContractFactory("MultiSigWallet");
        wallet = await MultiSigWallet.deploy(owners, NUM_CONFIRMATIONS_REQUIRED);
        await wallet.waitForDeployment();
    });

    describe("Deployment", function () {
        it("should set the valid owners and confirmations required", async function () {
            expect(await wallet.getOwners()).to.deep.equal(owners);
            expect(await wallet.numConfirmationsRequired()).to.equal(NUM_CONFIRMATIONS_REQUIRED);
        });

        it("should revert if owners are empty", async function () {
            await expect(MultiSigWallet.deploy([], NUM_CONFIRMATIONS_REQUIRED)).to.be.revertedWith("owners required");
        });

        it("should revert if confirmations required is invalid", async function () {
            await expect(MultiSigWallet.deploy(owners, 0)).to.be.revertedWith("invalid number of required confirmations");
            await expect(MultiSigWallet.deploy(owners, 4)).to.be.revertedWith("invalid number of required confirmations");
        });

        it("should revert if owner is not unique", async function () {
            await expect(MultiSigWallet.deploy([owner1.address, owner1.address], NUM_CONFIRMATIONS_REQUIRED)).to.be.revertedWith("owner not unique");
        });
    });

    describe("Receive / Fallback", function () {
        it("should receive ether and emit Deposit event", async function () {
            const depositAmount = ethers.parseEther("1");

            await expect(owner1.sendTransaction({ to: await wallet.getAddress(), value: depositAmount }))
                .to.emit(wallet, "Deposit")
                .withArgs(owner1.address, depositAmount, depositAmount);
            
            const balance = await ethers.provider.getBalance(await wallet.getAddress());
            expect(balance).to.equal(depositAmount);
        });
    });

    describe("Submit Transaction", function () {
        it("should submit a transaction", async function () {
            const to = nonOwner.address;
            const value = ethers.parseEther("0.1");
            const data = "0x00";

            await expect(wallet.connect(owner1).submitTransaction(to, value, data))
                .to.emit(wallet, "SubmitTransaction")
                .withArgs(owner1.address, 0, to, value, data);

            const txCount = await wallet.getTransactionCount();
            expect(txCount).to.equal(1);

            const tx = await wallet.getTransaction(0);
            expect(tx.to).to.equal(to);
            expect(tx.value).to.equal(value);
            expect(tx.data).to.equal(data);
            expect(tx.executed).to.equal(false);
            expect(tx.numConfirmations).to.equal(0);
        });

        it("should revert if not owner", async function () {
            await expect(wallet.connect(nonOwner).submitTransaction(nonOwner.address, ethers.parseEther("0.1"), "0x00"))
                .to.be.revertedWith("not owner");
        });
    });

    describe("Confirm Transaction", function () {
        beforeEach(async function () {
            await wallet.connect(owner1).submitTransaction(nonOwner.address, ethers.parseEther("0.1"), "0x00");
        });

        it("should confirm a transaction", async function () {
            await expect(wallet.connect(owner2).confirmTransaction(0))
                .to.emit(wallet, "ConfirmTransaction")
                .withArgs(owner2.address, 0);

            const tx = await wallet.getTransaction(0);
            expect(tx.numConfirmations).to.equal(1);
        });

        it("should revert if tx does not exist", async function () {
            await expect(wallet.connect(owner1).confirmTransaction(1)).to.be.revertedWith("tx does not exist");
        });

        it("should revert if already confirmed", async function () {
            await wallet.connect(owner2).confirmTransaction(0);
            await expect(wallet.connect(owner2).confirmTransaction(0)).to.be.revertedWith("tx already confirmed");
        });
    });

    describe("Execute Transaction", function () {
        const depositAmount = ethers.parseEther("1");
        const txValue = ethers.parseEther("0.5");

        beforeEach(async function () {
            await owner1.sendTransaction({ to: await wallet.getAddress(), value: depositAmount });
            await wallet.connect(owner1).submitTransaction(nonOwner.address, txValue, "0x00");
        });

        it("should execute transaction when confirmation count met", async function () {
            await wallet.connect(owner1).confirmTransaction(0);
            await wallet.connect(owner2).confirmTransaction(0);

            await expect(wallet.connect(owner3).executeTransaction(0))
                .to.emit(wallet, "ExecuteTransaction")
                .withArgs(owner3.address, 0);

            const tx = await wallet.getTransaction(0);
            expect(tx.executed).to.equal(true);

        });

        it("should revert if confirmations requirement not met", async function () {
            await wallet.connect(owner1).confirmTransaction(0);

            await expect(wallet.connect(owner1).executeTransaction(0)).to.be.revertedWith("cannot execute tx");
        });

        it("should revert if already executed", async function () {
            await wallet.connect(owner1).confirmTransaction(0);
            await wallet.connect(owner2).confirmTransaction(0);

            await wallet.connect(owner3).executeTransaction(0);
            await expect(wallet.connect(owner1).executeTransaction(0)).to.be.revertedWith("tx already executed");
        });
    });

    describe("Revoke Confirmation", function () {
        beforeEach(async function () {
            await wallet.connect(owner1).submitTransaction(nonOwner.address, ethers.parseEther("0.1"), "0x00");
            await wallet.connect(owner1).confirmTransaction(0);
        });

        it("should revoke a previously made confirmation", async function () {
            await expect(wallet.connect(owner1).revokeConfirmation(0))
                .to.emit(wallet, "RevokeConfirmation")
                .withArgs(owner1.address, 0);

            const tx = await wallet.getTransaction(0);
            expect(tx.numConfirmations).to.equal(0);
        });

        it("should revert if tx not confirmed by caller", async function () {
            await expect(wallet.connect(owner2).revokeConfirmation(0)).to.be.revertedWith("tx not confirmed");
        });
    });
});
