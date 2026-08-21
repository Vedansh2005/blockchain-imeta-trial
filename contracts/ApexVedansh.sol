// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ApexVedansh Token (APXVD)
 * @dev Standard BEP-20 / ERC-20 token for BNB Smart Chain with 1,000,000 initial supply.
 */
contract ApexVedansh is ERC20, ERC20Burnable, Ownable {
    // 1 Million tokens (with 18 decimal places)
    uint256 public constant INITIAL_SUPPLY = 1_000_000 * 10 ** 18;

    /**
     * @dev Constructor mints exactly 1,000,000 APXVD tokens to the deployer.
     */
    constructor() ERC20("Apex Vedansh", "APXVD") Ownable(msg.sender) {
        _mint(msg.sender, INITIAL_SUPPLY);
    }

    /**
     * @dev Optional mint function restricted to the contract owner.
     * @param to The recipient address for new tokens.
     * @param amount The amount of tokens to mint (in wei units).
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}
