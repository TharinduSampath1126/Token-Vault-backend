import hre from "hardhat";
import { expect } from "chai";
const { ethers } = await hre.network.connect();

describe("TokenVault", function () {
  let vault: any, owner: any, user: any;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();
    const Vault = await ethers.getContractFactory("TokenVault");
    vault = await Vault.deploy();
    await vault.waitForDeployment();
    console.log(`vault deployed: ${vault.target}`);
  });

  it("Should allow depoited", async function () {
    const amount = ethers.parseEther("1");
    await vault.connect(user).deposit({ value: amount });
    //check balance
    expect(await vault.balances(user.address)).to.equal(amount);
  });

  //withdraw test
  it("Should allow withdraw", async function () {
    const amount = ethers.parseEther("1");
    await vault.connect(user).deposit({ value: amount });
    //withdraw
    await vault.connect(user).withdraw(amount);
    expect(await vault.balances(user.address)).to.equal(0);
  });

  it("Over value withdrawal should fail", async function () {
    const amount = ethers.parseEther("1");
    await vault.connect(user).deposit({ value: amount });
    //withdraw
    await expect(
      vault.connect(user).withdraw(ethers.parseEther("2"))
    ).to.be.revertedWith("Insufficient withdraw");
  });

  it("user cannot withdraw all", async function () {
    await expect(vault.connect(user).withdrawAll()).to.be.revertedWith(
      "Only owner can call this function"
    );
  });

  it("withdraw all by owner", async function () {
    await vault.connect(user).deposit({ value: ethers.parseEther("1") });
    const initialOwnerBalance = await ethers.provider.getBalance(owner);
    await vault.connect(owner).withdrawAll();
    const finalOwnerBalance = await ethers.provider.getBalance(owner);
    expect(finalOwnerBalance).to.be.gt(initialOwnerBalance);
  });

  it("Owner can withdraw specific amount", async function () {
    await vault.connect(user).deposit({ value: ethers.parseEther("2") });

    const initialOwnerBalance = await ethers.provider.getBalance(owner); // 0
    const withdrawAmount = ethers.parseEther("1");

    await vault.connect(owner).ownerWithdraw(withdrawAmount);

    const finalOwnerBalance = await ethers.provider.getBalance(owner); // 1

    expect(finalOwnerBalance).to.be.gt(initialOwnerBalance);

    expect(await ethers.provider.getBalance(vault.target)).to.equal(
      ethers.parseEther("1")
    );
  });

  it("User cannot withdraw specific amount", async function () {
    await vault.connect(user).deposit({value:ethers.parseEther("1")});

    await expect(
      vault.connect(user).ownerWithdraw(ethers.parseEther("0.5"))
    ).to.be.revertedWith("Only owner can call this function")
  });

  it("multiple time withdraw", async function () {
    const amount = ethers.parseEther("3");
    await vault.connect(user).deposit({ value: amount });
    await vault.connect(user).withdraw(ethers.parseEther("1"));
    await vault.connect(user).withdraw(ethers.parseEther("1"));
    expect(await vault.balances(user.address)).to.equal(ethers.parseEther("1"));
  });

it("Withdrawing specific amount more than balance should fail", async function() {
        await vault.connect(user).deposit({value: ethers.parseEther("1")});

        const withdrawAmount = ethers.parseEther("2");

        await expect(vault.connect(owner).withdrawSpecificAmount(withdrawAmount)).to.be.revertedWith("Withdrawal transfer failed.");
    })

    it("Owner can withdraw zero amount", async function() {
        await vault.connect(user).deposit({value: ethers.parseEther("1")});

        const initialOwnerBalance = await ethers.provider.getBalance(owner);

        await vault.connect(owner).withdrawSpecificAmount(0);

        const finalOwnerBalance = await ethers.provider.getBalance(owner);
        expect(await ethers.provider.getBalance(vault.target)).to.equal(ethers.parseEther("1"));
    })
});