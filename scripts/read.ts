import hre from "hardhat";
const { ethers } = await hre.network.connect();

async function main() {
  const Vault = await ethers.getContractAt(
    "TokenVault",
    "0x5fbdb2315678afecb367f032d93f642f64180aa3"
    
  );

  console.log("owner", await Vault.owner());
  console.log("balance", await ethers.provider.getBalance(Vault.target));
}
main();
