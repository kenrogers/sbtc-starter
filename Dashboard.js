"use client";
import React, { useState, useEffect } from "react";
import dynamic from 'next/dynamic';
import { STACKS_TESTNET } from "@stacks/network"; 
import * as StacksTransactions from "@stacks/transactions";
import DashboardData from '../components/DashboardData';
import StatusBadge from '../components/StatusBadge';
import DashboardButtons from '../components/DashboardButtons';
// Line 8: Import everything individually to be safe
import { AppConfig, UserSession, showConnect, openContractCall } from '@stacks/connect';

// Line 9: Use the names directly
const appConfig = new AppConfig(['store_write', 'publish_data']);

// Line 10: Export the session
export const userSession = new UserSession({ appConfig });

// NEW Line 11: This is the "Magic Trick"
// It creates a 'backup' so your handleStake function doesn't crash
const StacksConnect = { showConnect, openContractCall };

// --- CONFIGURATION ---
// I've added your deployed contract details here
const CONTRACT_ADDRESS = "ST414MTX2NQ4MVMRE2J9CQATKDEWVXT3DA96XHHA";
const CONTRACT_NAME = "bigview-treasury";
const network = 'testnet';

function Dashboard() {
  const [stake, setStake] = useState(0);
    const [reward, setReward] = useState(0);
      const [message, setMessage] = useState("Ready");

        // PASTE YOUR REAL TESTNET ADDRESS HERE 
        const userData = userSession.isUserSignedIn() ? userSession.loadUserData() : null;
          const userAddress = userData ? userData.profile.stxAddress.testnet : null;
                              
                                    
                                    

            async function fetchMySummary() {
                if (!userAddress) return;
                    setMessage("Fetching real contract data...");
                        try {
                              const result = await StacksTransactions.fetchCallReadOnlyFunction({
                                      contractAddress: CONTRACT_ADDRESS,
                                              contractName: CONTRACT_NAME,
                                                      functionName: "dashboard-summary",
                                                              functionArgs: [],
                                                                      network,
                                                                              senderAddress: userAddress,
                                                                                    });
                                                                                          
                                                                                                // This will print the actual data from your deployed contract!
                                                                                                      console.log("REAL CONTRACT DATA:", result);
                                                                                                            setMessage("Data Loaded from Testnet");
                                                                                                                  
                                                                                                                        // If you want to see the numbers in the UI, we'd parse 'result' here
                                                                                                                            } catch (e) { 
                                                                                                                                  console.error("Contract Fetch Error:", e);
                                                                                                                                        setMessage("Error fetching from contract.");
                                                                                                                                            }
                                                                                                                                              }

                                                                                                                                                useEffect(() => {
                                                                                                                                                    fetchMySummary();
                                                                                                                                                      }, []);

                                                                                                                                                        const executeContractCall = async (functionName, functionArgs, successMsg) => {
                                                                                                                                                            setMessage(`Calling ${functionName}...`);

                                                                                                                                                                const options = {
                                                                                                                                                                      contractAddress: CONTRACT_ADDRESS,
                                                                                                                                                                            contractName: CONTRACT_NAME,
                                                                                                                                                                                  functionName,
                                                                                                                                                                                        functionArgs,
                                                                                                                                                                                              network,
                                                                                                                                                                                                    onFinish: (data) => {
                                                                                                                                                                                                            setMessage(`${successMsg}! TX: ${data.txId.substring(0, 10)}`);
                                                                                                                                                                                                                  },
                                                                                                                                                                                                                        onCancel: () => setMessage("Transaction cancelled."),
                                                                                                                                                                                                                            };

                                                                                                                                                                                                                                // This will trigger your Leather/Xverse wallet if you have it
                                                                                                                                                                                                                                    if (window.StacksProvider || window.LeatherProvider) {
                                                                                                                                                                                                                                          await openContractCall(options);
                                                                                                                                                                                                                                              } else {
                                                                                                                                                                                                                                                    setMessage("Wallet not found. Use a Stacks-compatible browser.");
                                                                                                                                                                                                                                                        }
                                                                                                                                                                                                                                                          };

                                                                                                                                                                                                                              
                                                                                                                                                                                                            
                                                                                                                                                                                                             const handleStake = async () => {
                                                                                                                                                                                                                      // 1. Check if the tools are available (The Search Party)
                                                                                                                                                                                                                          const showConnectTool = StacksConnect?.showConnect || window?.StacksProvider?.showConnect;

                                                                                                                                                                                                                              if (!userSession.isUserSignedIn()) {
                                                                                                                                                                                                                                    if (typeof showConnectTool === 'function') {
                                                                                                                                                                                                                                            showConnectTool({
                                                                                                                                                                                                                                                      appDetails: {
                                                                                                                                                                                                                                                                  name: "BigView Treasury",
                                                                                                                                                                                                                                                                              icon: window.location.origin + "/logo.png",
                                                                                                                                                                                                                                                                                        },
                                                                                                                                                                                                                                                                                                  userSession,
                                                                                                                                                                                                                                                                                                            redirectTo: window.location.origin, // This handles the return trip correctly
                                                                                                                                                                                                                                                                                                                      onFinish: () => {
                                                                                                                                                                                                                                                                                                                                  window.location.reload();
                                                                                                                                                                                                                                                                                                                                            },
                                                                                                                                                                                                                                                                                                                                                    });
                                                                                                                                                                                                                                                                                                                                                          } else {
                                                                                                                                                                                                                                                                                                                                                                  alert("Stacks connection tool not found. Please ensure you are using a Stacks-compatible wallet browser.");
                                                                                                                                                                                                                                                                                                                                                                        }
                                                                                                                                                                                                                                                                                                                                                                              return;
                                                                                                                                                                                                                                                                                                                                                                                  }

                                                                                                                                                                                                                                                                                                                                                                                      // 2. The Staking Logic
                                                                                                                                                                                                                                                                                                                                                                                          const openCallTool = StacksConnect?.openContractCall || window?.StacksProvider?.openContractCall;

                                                                                                                                                                                                                                                                                                                                                                                              if (typeof openCallTool === 'function') {
                                                                                                                                                                                                                                                                                                                                                                                                    const amount = StacksTransactions.uintCV(1000000); // 1 STX

                                                                                                                                                                                                                                                                                                                                                                                                          await openCallTool({
                                                                                                                                                                                                                                                                                                                                                                                                                  contractAddress: CONTRACT_ADDRESS,
                                                                                                                                                                                                                                                                                                                                                                                                                          contractName: CONTRACT_NAME,
                                                                                                                                                                                                                                                                                                                                                                                                                                  functionName: "stake",
                                                                                                       
