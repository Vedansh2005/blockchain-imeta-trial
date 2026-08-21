const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ApexVedansh Token (APXVD)", function () {
  let Token, token, owner, addr1, addr2;
  const ONE_MILLION = ethers.parseEther("1000000");

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    Token = await ethers.getContractFactory("ApexVedansh");
    token = await Token.deploy();
    await token.waitForDeployment();
  });

  describe("Deployment & Metadata", function () {
    it("Should have correct token name", async function () {
      expect(await token.name()).to.equal("Apex Vedansh");
    });

    it("Should have correct symbol", async function () {
      expect(await token.symbol()).to.equal("APXVD");
    });

    it("Should have 18 decimals", async function () {
      expect(await token.decimals()).to.equal(18);
    });

    it("Should assign total supply of 1,000,000 tokens to the owner", async function () {
      const ownerBalance = await token.balanceOf(owner.address);
      const totalSupply = await token.totalSupply();
      expect(totalSupply).to.equal(ONE_MILLION);
      expect(ownerBalance).to.equal(ONE_MILLION);
    });

    it("Should set deployer as contract owner", async function () {
      expect(await token.owner()).to.equal(owner.address);
    });
  });

  describe("Transfers & Balances", function () {
    it("Should transfer tokens between accounts", async function () {
      const transferAmount = ethers.parseEther("5000");
      await token.transfer(addr1.address, transferAmount);

      expect(await token.balanceOf(addr1.address)).to.equal(transferAmount);
      expect(await token.balanceOf(owner.address)).to.equal(ONE_MILLION - transferAmount);
    });

    it("Should fail when sender does not have enough balance", async function () {
      const initialAddr1Balance = await token.balanceOf(addr1.address);
      await expect(
        token.connect(addr1).transfer(owner.address, ethers.parseEther("1"))
      ).to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
      expect(await token.balanceOf(addr1.address)).to.equal(initialAddr1Balance);
    });
  });

  describe("Burn & Mint", function () {
    it("Should allow holders to burn tokens and reduce total supply", async function () {
      const burnAmount = ethers.parseEther("10000");
      await token.burn(burnAmount);

      expect(await token.totalSupply()).to.equal(ONE_MILLION - burnAmount);
      expect(await token.balanceOf(owner.address)).to.equal(ONE_MILLION - burnAmount);
    });

    it("Should allow owner to mint additional tokens", async function () {
      const mintAmount = ethers.parseEther("50000");
      await token.mint(addr1.address, mintAmount);

      expect(await token.balanceOf(addr1.address)).to.equal(mintAmount);
      expect(await token.totalSupply()).to.equal(ONE_MILLION + mintAmount);
    });

    it("Should prevent non-owners from minting tokens", async function () {
      await expect(
        token.connect(addr1).mint(addr1.address, ethers.parseEther("100"))
      ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });
  });
});
