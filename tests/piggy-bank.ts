import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";

describe("piggy-bank", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.PiggyBank as Program;
  const user = provider.wallet;

  const [piggyBankPda] = anchor.web3.PublicKey.findProgramAddressSync(
    [Buffer.from("piggy-bank"), user.publicKey.toBuffer()],
    program.programId
  );

  it("Initializes the piggy bank", async () => {
    try {
      await program.methods.initialize().accounts({
        piggyBank: piggyBankPda,
        user: user.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      }).rpc();

      console.log("Piggy bank created at:", piggyBankPda.toBase58());
    } catch {
      console.log("Already initialized:", piggyBankPda.toBase58());
    }
  });

  it("Deposits SOL", async () => {
    await program.methods.deposit(new anchor.BN(100000000)).accounts({
      piggyBank: piggyBankPda,
      user: user.publicKey,
      systemProgram: anchor.web3.SystemProgram.programId,
    }).rpc();

    const balance = await provider.connection.getBalance(piggyBankPda);
    console.log("Deposited. New PDA balance:", balance / 1e9, "SOL");
  });

  it("Withdraws SOL", async () => {
    await program.methods.withdraw(new anchor.BN(50000000)).accounts({
      piggyBank: piggyBankPda,
      user: user.publicKey,
      systemProgram: anchor.web3.SystemProgram.programId,
    }).rpc();

    const userBalance = await provider.connection.getBalance(user.publicKey);
    console.log("Withdrew. User balance:", userBalance / 1e9, "SOL");
  });
});