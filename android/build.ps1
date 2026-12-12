param([string]$Sdk=$env:ANDROID_HOME)
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
if(!$Sdk){throw "Specify the path to the Android SDK with -Sdk."}
$tool=Join-Path $Sdk 'build-tools\35.0.0'
$platform=Join-Path $Sdk 'platforms\android-35\android.jar'
$out="android\build"
New-Item -ItemType Directory -Force -Path $out,"$out\classes","$out\dex",'.local-signing' | Out-Null
function Invoke-BuildTool($exe,[string[]]$arguments) {
    & $exe @arguments
    if($LASTEXITCODE -ne 0){throw "Build step failed in $exe"}
}
$keys='.local-signing\preview.p12'
$secret='.local-signing\preview.pass'
if(!(Test-Path -LiteralPath $keys)){
    $random=New-Object byte[] 32
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($random)
    [Convert]::ToBase64String($random) | Set-Content -Encoding ascii -LiteralPath $secret
    Invoke-BuildTool keytool @('-genkeypair','-alias','saytrail','-keyalg','RSA','-keysize','3072','-validity','7300','-keystore',$keys,'-storetype','PKCS12','-storepass:file',$secret,'-dname','CN=Saytrail Local Preview')
}
Invoke-BuildTool "$tool\aapt2.exe" @('compile','--dir','android\res','-o',"$out\resources.zip")
Invoke-BuildTool "$tool\aapt2.exe" @('link','-o',"$out\resources.apk",'-I',$platform,'--manifest','android\AndroidManifest.xml','--java',$out,'-A','public',"$out\resources.zip")
$files=(Get-ChildItem 'android\src' -Filter '*.java').FullName
Invoke-BuildTool javac (@('-encoding','UTF-8','--release','11','-classpath',$platform,'-d',"$out\classes","$out\app\saytrail\practice\R.java")+$files)
Invoke-BuildTool jar @('cf',"$out\code.jar",'-C',"$out\classes",'.')
Invoke-BuildTool java @('-cp',"$tool\lib\d8.jar",'com.android.tools.r8.D8','--release','--min-api','26','--lib',$platform,'--output',"$out\dex","$out\code.jar")
Invoke-BuildTool jar @('uf',"$out\resources.apk",'-C',"$out\dex",'classes.dex')
Invoke-BuildTool "$tool\zipalign.exe" @('-f','4',"$out\resources.apk","$out\aligned.apk")
Invoke-BuildTool java @('-jar',"$tool\lib\apksigner.jar",'sign','--ks',$keys,'--ks-pass',"file:$secret",'--v4-signing-enabled','false','--out','Saytrail.apk',"$out\aligned.apk")
Invoke-BuildTool java @('-jar',"$tool\lib\apksigner.jar",'verify','--verbose','Saytrail.apk')
Get-FileHash Saytrail.apk -Algorithm SHA256
