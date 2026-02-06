import hre from "hardhat"
const {ethers} = await hre.network.connect()

async function main(){

const Vault = await ethers.getContractFactory("TokenVault");
const vault = await Vault.deploy();
await vault.waitForDeployment();

console.log("Vault deployed to:", vault.target);
}
main();