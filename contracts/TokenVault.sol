//SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TokenVault {
    address public owner;
    mapping(address => uint) public balances;

    event Deposited(address indexed user, uint amount);
    event Withdrawn(address indexed user, uint amount);

    constructor() {
        owner = msg.sender;
    }

    //modifiers
    modifier onlyOwner(){
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    //transfer ownership
    function _transferOwnership(address newOwner) internal virtual {
        owner = newOwner;
    }

    function transferOwnership(address newOwner) public virtual onlyOwner {
        require(
            newOwner != address(0),
            "New owner is the zero address"
        );
        _transferOwnership(newOwner);
    }






    //Deposit user tokens
    function deposit() public payable {
        require(msg.value > 0, "Deposit amount must be greater than zero");
        balances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    //Withdraw deposited tokens
    function withdraw(uint amount) public {
        require(balances[msg.sender] >= amount, "Insufficient withdraw");
        balances[msg.sender] -= amount;
        payable(msg.sender).transfer(amount);
        emit Withdrawn(msg.sender, amount);
    }

    //emergency withdraw by owner
    function withdrawAll() public onlyOwner{
        (bool success, )= payable(msg.sender).call{value:address(this).balance}("");
        require(success, "Withdraw failed");
    }

    // owner withdraw specific amount
    function ownerWithdraw(uint amount) public onlyOwner{
        (bool success, )= payable(msg.sender).call{value:amount}("");
        require(success, "Withdraw failed");
    }
}
