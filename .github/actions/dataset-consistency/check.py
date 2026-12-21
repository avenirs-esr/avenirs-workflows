#!/usr/bin/env python3
"""Checks that the demo datasets of the api, back-office and security services tell the same story.

usage: check.py <api> <back-office> <security>   (root of each repository)
A service which has no dataset (src/main/resources/dataset/tables) is left out.
"""
import csv
import sys
from pathlib import Path


def tables(root):
    folder = Path(root) / "src/main/resources/dataset/tables"
    if not folder.is_dir():
        return None

    def read(name):
        with open(folder / f"{name}.csv", encoding="utf-8", newline="") as file:
            return list(csv.DictReader(file))

    return read


def back_office_accounts(read):
    eppns = {user["id"]: user["eppn"].lower() for user in read("external_user")}
    accounts = {eppn: set() for eppn in eppns.values()}
    for row in read("external_user_category"):
        if row["id_external_user"] in eppns:
            accounts[eppns[row["id_external_user"]]].add(row["category"])
    return accounts


def security_accounts(read):
    eppns = {principal["id"]: principal["eppn"].lower() for principal in read("principal")}
    accounts = {eppn: set() for eppn in eppns.values()}
    for row in read("principal_category"):
        if row["id_principal"] in eppns:
            accounts[eppns[row["id_principal"]]].add(row["category"])
    return accounts


def api_accounts(read):
    eppns = {row["user_id"]: row["eppn"].lower() for row in read("user_principal")}
    accounts = {eppn: set() for eppn in eppns.values()}
    for table, category in (("student", "STUDENT"), ("staff", "STAFF")):
        for row in read(table):
            if row["user_id"] in eppns:
                accounts[eppns[row["user_id"]]].add(category)
    return accounts


def check(api, back_office, security):
    errors = []
    if back_office and security:
        expected, actual = back_office_accounts(back_office), security_accounts(security)
        for eppn in sorted(expected.keys() - actual.keys()):
            errors.append(f"{eppn}: user of the back-office without account in security")
        for eppn in sorted(actual.keys() - expected.keys()):
            errors.append(f"{eppn}: account of security unknown to the back-office")
        for eppn in sorted(expected.keys() & actual.keys()):
            if expected[eppn] != actual[eppn]:
                errors.append(
                    f"{eppn}: categories {sorted(expected[eppn])} in the back-office,"
                    f" {sorted(actual[eppn])} in security"
                )
    if api and back_office:
        known = back_office_accounts(back_office)
        for eppn, categories in sorted(api_accounts(api).items()):
            if not categories:
                continue  # no student nor staff profile: not somebody who can use the application
            if eppn not in known:
                errors.append(f"{eppn}: user of the api unknown to the back-office")
            elif not categories <= known[eppn]:
                errors.append(
                    f"{eppn}: {sorted(categories)} in the api, {sorted(known[eppn])} in the back-office"
                )
        institutions = {row["id"] for row in back_office("institution")}
        for row in api("skill_referential"):
            if row["institution_id"] and row["institution_id"] not in institutions:
                errors.append(
                    f"skill referential {row['title']}: institution {row['institution_id']}"
                    " unknown to the back-office"
                )
    return errors


def main(paths):
    if len(paths) != 3:
        print(__doc__)
        return 2
    services = dict(zip(("api", "back-office", "security"), map(tables, paths)))
    for name, read in services.items():
        if read is None:
            print(f"{name}: no dataset, left out")
    errors = check(*services.values())
    for error in errors:
        print(f"::error::{error}")
    print("✘ The datasets disagree" if errors else "✔ The datasets agree")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
