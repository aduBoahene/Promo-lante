#create database
#Access the psql shell
#psql postgres
#create role/user with password
#CREATE ROLE postgres WITH LOGIN PASSWORD 'Ab@12345';
#ALTER ROLE postgres CREATEDB;


# Open the PostgreSQL CLI
psql-cli:
	psql postgres

# Create the postgres role
create-role:
	psql -U postgres -d postgres -c "CREATE ROLE postgres WITH LOGIN PASSWORD 'Ab@12345';"

# Alter the role to allow database creation
alter-role:
	psql -U postgres -d postgres -c "ALTER ROLE postgres CREATEDB;"

# Create a database and set its owner to a specific role
create-database:
	psql -U postgres -d postgres -c "CREATE DATABASE xpress_connect_database WITH OWNER postgres;"

# Test the connection to the database
test-connection:
	psql -U postgres -h 127.0.0.1 -d xpress_connect_database





